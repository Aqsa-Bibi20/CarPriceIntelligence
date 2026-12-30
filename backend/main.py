from typing import Literal, Optional
import joblib
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field
from pydantic import BaseModel

app = FastAPI(title="GaariGuru API")
model = joblib.load("backend/model.joblib")


class Car(BaseModel):
    brand: str
    model: str
    variant: str = "Unknown"
    city: str
    fuel_type: str
    transmission: Literal["Automatic", "Manual"]
    year: int = Field(ge=1961, le=2026)
    mileage_km: Optional[float] = Field(None, ge=0, le=500000)
    engine_cc: Optional[float] = Field(None, ge=600, le=6000)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/predict")
def predict(car: Car):
    row = pd.DataFrame([car.model_dump()]).astype(
        {"mileage_km": float, "engine_cc": float})
    price = model.predict(row)[0]
    return {"predicted_price_pkr": round(float(price)),
            "note": "Estimate of asking price. Car condition is not included."}
import json
import os
from fastapi import Depends
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["*"], allow_headers=["*"])

df = pd.read_csv("data/processed/cars_clean.csv")


def filtered(brand: Optional[str] = None, model: Optional[str] = None,
             city: Optional[str] = None, year: Optional[int] = None,
             fuel_type: Optional[str] = None, transmission: Optional[str] = None):
    d = df
    chosen = {"brand": brand, "model": model, "city": city, "year": year,
              "fuel_type": fuel_type, "transmission": transmission}
    for col, value in chosen.items():
        if value:
            d = d[d[col] == value]
    return d


@app.get("/summary")
def summary(d=Depends(filtered)):
    empty = d.empty
    return {"total_ads": len(d),
            "average_price": None if empty else round(float(d["price_pkr"].mean())),
            "median_price": None if empty else round(float(d["price_pkr"].median())),
            "brands": int(d["brand"].nunique()),
            "cities": int(d["city"].nunique())}


@app.get("/options")
def options():
    cols = ["brand", "model", "city", "year", "fuel_type", "transmission"]
    return {c: sorted(df[c].dropna().unique().tolist()) for c in cols}


@app.get("/charts/{group}")
def chart(group: Literal["brand", "year", "city"], d=Depends(filtered)):
    g = d.groupby(group)["price_pkr"].agg(["median", "count"]).reset_index()
    if group == "year":
        g = g.sort_values("year")
    else:
        g = g.sort_values("count", ascending=False).head(10)
    return json.loads(g.to_json(orient="records"))


@app.get("/cars")
def cars(search: str = "",
         sort_by: Literal["price_pkr", "year", "mileage_km"] = "price_pkr",
         order: Literal["asc", "desc"] = "desc",
         page: int = 1, d=Depends(filtered)):
    if search:
        d = d[d["title"].str.contains(search, case=False, regex=False)]
    d = d.sort_values(sort_by, ascending=order == "asc")
    start = (max(page, 1) - 1) * 20
    cols = ["title", "brand", "model", "year", "price_pkr", "mileage_km", "city"]
    rows = json.loads(d[cols].iloc[start:start + 20].to_json(orient="records"))
    return {"total": len(d), "rows": rows}
@app.get("/choices")
def choices(brand: str, model: str = "", year: int = 0):
    sub = df[df["brand"] == brand]
    models = sorted(sub["model"].dropna().unique().tolist())
    if model:
        sub = sub[sub["model"] == model]
    years = sorted(sub["year"].dropna().astype(int).unique().tolist(), reverse=True)
    if year:
        sub = sub[sub["year"] == year]
    return {
        "models": models,
        "years": years,
        "variants": sorted(sub["variant"].dropna().unique().tolist()),
        "fuels": sorted(sub["fuel_type"].dropna().unique().tolist()),
        "transmissions": sorted(sub["transmission"].dropna().unique().tolist()),
    }
from fastapi.staticfiles import StaticFiles
app.mount("/eda", StaticFiles(directory="docs/eda"), name="eda")
import faiss
import numpy as np
from fastembed import TextEmbedding

rag_index = faiss.read_index("rag/index.faiss")
with open("rag/chunks.json", encoding="utf-8") as f:
    chunks = json.load(f)
embedder = TextEmbedding("BAAI/bge-small-en-v1.5", cache_dir="rag/model_cache")


class Question(BaseModel):
    question: str = Field(min_length=3, max_length=300)


@app.post("/ask")
def ask(q: Question):
    v = np.array(list(embedder.query_embed(q.question)), dtype="float32")
    faiss.normalize_L2(v)
    scores, ids = rag_index.search(v, 3)
    best = float(scores[0][0])
    if best < 0.60:
        return {"found": False, "results": []}
    results = []
    for s, i in zip(scores[0], ids[0]):
        if s >= 0.60 and s >= best - 0.08:
            c = chunks[i]
            text = " ".join(line for line in c["text"].splitlines()
                            if line and not line.startswith(("#", "Source")))
            results.append({"title": c["question"], "text": text,
                            "source": c["source"], "score": round(float(s), 2)})
    return {"found": True, "results": results}
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

load_dotenv(".env")
llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    google_api_key=os.getenv("GEMINI_API_KEY"),
)


@app.post("/chat")
def chat(q: Question):
    found = ask(q)
    if not found["found"]:
        return {"found": False, "answer": "I don't have information about this.", "sources": []}
    prompt = (
        "Answer only from the evidence. If it is not enough, say so. "
        "Reply in the language of the question.\n"
        f"Evidence: {json.dumps(found['results'])}\n"
        f"Question: {q.question}"
    )
    try:
        answer = llm.invoke(prompt).text
    except Exception as e:
        print(e)
        answer = "The AI service is not available right now. See the sources below."
    return {"found": True, "answer": answer, "sources": found["results"]}
summary_cache = {}


@app.get("/ai-summary")
def ai_summary():
    if "text" not in summary_cache:
        facts = {
            "total_ads": len(df),
            "median_price_pkr": int(df["price_pkr"].median()),
            "average_price_pkr": int(df["price_pkr"].mean()),
            "top_brands_by_ads": df["brand"].value_counts().head(3).to_dict(),
            "median_price_by_gear_pkr": df.groupby("transmission")["price_pkr"].median().to_dict(),
        }
        try:
            summary_cache["text"] = llm.invoke(
                "Write 3 short sentences in very simple English for a used car buyer. "
                "Use only these facts, write prices in lakh (1 lakh = 100000), no markdown. "
                f"Facts: {facts}").text
        except Exception as e:
            print(e)
            return {"summary": "AI summary is not available right now."}
    return {"summary": summary_cache["text"]}