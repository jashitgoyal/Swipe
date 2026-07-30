import os
from google import genai
from dotenv import load_dotenv

load_dotenv(dotenv_path="../backend/.env")

gemini_key = os.environ.get("GEMINI_API_KEY")
client = None
if gemini_key:
    client = genai.Client(api_key=gemini_key)
else:
    print("Warning: GEMINI_API_KEY not found in environment.")

def generate_embedding(text):
    """
    Generate a 768-dimensional embedding using Google's text-embedding-004 model via the modern google-genai SDK.
    """
    if not text or not client:
        return None
    try:
        result = client.models.embed_content(
            model='gemini-embedding-001',
            contents=text,
            config={'task_type': 'RETRIEVAL_DOCUMENT'}
        )
        return result.embeddings[0].values[:768]
    except Exception as e:
        print(f"Error generating embedding with Google GenAI: {e}")
        return None

def embed_job_for_db(job_id, job_text, db_conn):
    """
    Generates a Google Gemini embedding for a job and stores 
    it if pgvector tables exist.
    """
    embedding = generate_embedding(job_text)
    if not embedding:
        return
    
    try:
        cursor = db_conn.cursor()
        # Ensure your SQL schema is set to vector(768)
        cursor.execute(
            "INSERT INTO job_embeddings (job_id, embedding) VALUES (%s, %s) ON CONFLICT (job_id) DO UPDATE SET embedding = EXCLUDED.embedding",
            (job_id, embedding)
        )
        db_conn.commit()
        cursor.close()
    except Exception as e:
        # Ignore if the table does not exist or pgvector isn't installed
        db_conn.rollback()
        pass
