# Swipe Data Pipeline

Python-based job ingestion pipeline that scrapes LinkedIn jobs via Apify and generates AI embeddings using Google Gemini.

## Components

### `scraper.py`
- Triggers `cheap_scraper/linkedin-job-scraper` Apify actor
- Searches for "React Developer" and "Node.js Developer" in India
- Parses results: title, company, salary, applicant count, description
- Upserts jobs into PostgreSQL via `db.upsert_job()`
- Generates embeddings for each job via `embedder.embed_job_for_db()`

### `embedder.py`
- Uses Google Gemini `gemini-embedding-001` model
- Generates 768-dimensional embeddings with `RETRIEVAL_DOCUMENT` task type
- Stores in `job_embeddings` table (pgvector VECTOR(768))
- Gracefully handles missing `GEMINI_API_KEY` or missing pgvector extension

### `db.py`
- PostgreSQL connection using `psycopg2`
- `upsert_job()` - inserts or updates jobs keyed on `external_url`
- Re-activates previously expired jobs on re-insertion

## Setup

```bash
cd data-pipeline
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Pipeline reads backend/.env for DATABASE_URL and GEMINI_API_KEY
cp ../backend/.env .
# Or set them directly

python scraper.py
```

## Dependencies

- `apify-client` - Apify API client
- `google-genai` - Google Generative AI SDK
- `psycopg2-binary` - PostgreSQL adapter
- `python-dotenv` - Environment variable loading

## Notes

- The Apify API token is hardcoded in `scraper.py` (dev instance). Move to env var for production.
- Salary parsing handles `$` and comma-formatted values.
- Embedding failures are silently ignored (pgvector not required for basic operation).
