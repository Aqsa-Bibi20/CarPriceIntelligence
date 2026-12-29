FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN mkdir -p data/raw data/processed
RUN python -c "import urllib.request as u, zipfile; u.urlretrieve('https://www.kaggle.com/api/v1/datasets/download/danishjmeo/pakistan-used-cars-dataset-prices-and-specs-2026', 'd.zip'); zipfile.ZipFile('d.zip').extractall('data/raw')"
RUN python notebooks/02_clean.py
RUN python -c "from fastembed import TextEmbedding; TextEmbedding('BAAI/bge-small-en-v1.5', cache_dir='rag/model_cache')"
CMD uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}