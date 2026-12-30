# Car Price Intelligence – Used Car Market Intelligence for Pakistan

**Know what a used car is worth before you buy or sell it.**

**Live website:** https://Car Price Intelligence-web.onrender.com · **API docs:** https://Car Price Intelligence.onrender.com/docs

> The project runs on a free server that sleeps when unused, so the first load can take a minute or two.

## About the project
Used car prices in Pakistan vary widely with the brand, model, year, engine, mileage and city. A buyer may not know whether an ad is expensive, and a seller may not know what to ask.

Car Price Intelligence (formerly Car Price Intelligence) studies 10,589 used car ads and turns them into something a normal person can use. You can explore the market, compare two cars, estimate an asking price and ask car-buying questions. It is an end-to-end Data Science project: data cleaning, analysis, machine learning, retrieval-augmented generation (RAG) and a deployed web application.

## What you can do
| Page | What it offers |
|---|---|
| Overview | Key numbers, filters, price charts, an AI-written summary and analysis charts with simple explanations |
| Explore Data | Search, sort and browse the car ads |
| Predictions | Estimate an asking price and check if an ad looks overpriced |
| Compare | Median and average asking prices of two cars side by side |
| Ask AI | Answers about inspection, fraud, documents, transfer and token tax, with sources |
| About | Data source, method, model results, limitations and data dictionary |

## Screenshots
![Overview](docs/screenshots/overview.png)
![Price prediction](docs/screenshots/predictions.png)
![Compare](docs/screenshots/compare.png)
![AI assistant](docs/screenshots/ai.png)

## The data
Source: [PakWheels used cars dataset on Kaggle](https://www.kaggle.com/datasets/danishjmeo/pakistan-used-cars-dataset-prices-and-specs-2026), 10,589 ads and 17 columns collected on 28 September 2026, shared for research and educational use. The content belongs to PakWheels and its users, so the data is not stored in this repository.

**Cleaning decisions**
- Mileage above 500,000 km and engine size below 600 cc were treated as unreliable and left blank. No rows were deleted.
- A wrongly split model name (Hyundai Santa Fe) was fixed.
- Missing text values were marked "Unknown". Missing numbers are filled inside the model pipeline using training data only.

## What the analysis found
- Prices are right-skewed: the median (about 34 lakh) is well below the average (about 49 lakh).
- Toyota, Suzuki and Honda have the most ads.
- Engine size has the strongest linear relationship with price (0.63), followed by car age (-0.33) and mileage (-0.27). This does not prove cause.
- Automatic cars have a higher median price than manual cars.

## Price prediction model
Inputs: brand, model, variant, year, city, fuel type, transmission, mileage and engine size. The data was split 80% for training and 20% for testing.

| Model (test data, 2,118 ads) | MAE (lakh) | RMSE (lakh) | R² |
|---|---|---|---|
| Median baseline | 27.49 | 57.03 | -0.051 |
| Linear Regression | 8.94 | 20.31 | 0.867 |
| **Random Forest (used)** | **4.35** | **10.86** | **0.962** |

The Random Forest's average error is about half that of Linear Regression. Errors are larger in percentage terms for cheap cars, and can be very large for rare, expensive ones.

## How the AI assistant works
1. Selected documents are split into small sections with LangChain.
2. Each section is turned into an embedding (bge-small-en-v1.5) and stored in a FAISS index.
3. A question is matched against the index. If nothing is close enough, the assistant says it does not know.
4. Otherwise Gemini writes an answer from the matching sections only, and the sources are shown.

## Architecture
```
Kaggle data → Pandas cleaning → EDA + Scikit-learn model ─┐
                                                          ├→ FastAPI → React + Recharts
Documents → LangChain → Embeddings → FAISS → Gemini ──────┘
```

| Area | Tools |
|---|---|
| Data and analysis | Python, Pandas, NumPy, Matplotlib, Seaborn |
| Machine learning | Scikit-learn |
| AI assistant | LangChain, FastEmbed, FAISS, Gemini |
| Web | FastAPI, React, Recharts |
| Delivery | Git, GitHub, Docker, Render |

## Project structure
```
backend/     FastAPI app and trained model
frontend/    React website
notebooks/   exploration, cleaning, EDA and model scripts
rag/         documents, index and index builder
docs/        charts and screenshots
Dockerfile   backend container
```

## Run it locally (Windows, Python 3.11, Node.js)
Download the dataset CSV into `data/raw`, copy `.env.example` to `.env` and add your Gemini API key.

Backend, from the project folder:
```
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python notebooks\02_clean.py
python -m uvicorn backend.main:app --reload
```

Frontend, in a second terminal:
```
cd frontend
npm install
npm run dev
```
Then open http://localhost:5173

## API
| Endpoint | Purpose |
|---|---|
| GET /health | Server check |
| GET /summary, /options, /choices | Key numbers and dropdown values |
| GET /charts/{brand, year, city} | Chart data |
| GET /cars | Search, sort and pages |
| POST /predict | Price estimate |
| GET /ai-summary | Short summary of the dataset |
| POST /ask, /chat | Document search and AI answer |

Environment variables: `GEMINI_API_KEY` and `ALLOWED_ORIGINS` (backend), `VITE_API_URL` (frontend).

## Limitations
- Prices are asking prices, not final sale prices, and they will get old.
- The model cannot see a car's condition, accidents or paint.
- The dataset has no local or imported (assembly) column.
- Some assistant sources are unofficial. Transfer and tax guidance covers Punjab only, and rules can change.
- Testing was manual; there are no automated tests yet.

## Author
**Aqsa Bibi** · Introduction to Data Science semester project
