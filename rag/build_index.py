import glob
import json
import faiss
from fastembed import TextEmbedding
from langchain_text_splitters import MarkdownHeaderTextSplitter

splitter = MarkdownHeaderTextSplitter([("##", "question")], strip_headers=False)
chunks = []
for path in sorted(glob.glob("rag/documents/*.md")):
    with open(path, encoding="utf-8") as f:
        for doc in splitter.split_text(f.read()):
            if "question" not in doc.metadata:
                continue
            source = [line for line in doc.page_content.splitlines()
                      if line.startswith("Source")]
            chunks.append({"file": path.replace("\\", "/").split("/")[-1],
                           "question": doc.metadata["question"],
                           "text": doc.page_content,
                           "source": " ".join(source)})

model = TextEmbedding("BAAI/bge-small-en-v1.5", cache_dir="rag/model_cache")
vectors = next(iter([list(model.embed([c["text"] for c in chunks]))]))
import numpy as np
vectors = np.array(vectors, dtype="float32")
faiss.normalize_L2(vectors)

index = faiss.IndexFlatIP(vectors.shape[1])
index.add(vectors)
faiss.write_index(index, "rag/index.faiss")
with open("rag/chunks.json", "w", encoding="utf-8") as f:
    json.dump(chunks, f, indent=2)
print("Chunks:", len(chunks))

for q in ["How do I check if a car is stolen?",
          "Should I pay advance money?",
          "What is the weather today?"]:
    v = np.array(list(model.query_embed(q)), dtype="float32")
    faiss.normalize_L2(v)
    scores, ids = index.search(v, 2)
    print("\nQ:", q)
    for s, i in zip(scores[0], ids[0]):
        print(" ", round(float(s), 2), chunks[i]["file"], "|", chunks[i]["question"])