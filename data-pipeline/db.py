import os
import psycopg2
from dotenv import load_dotenv

# Load env variables from backend/.env primarily or a local .env
load_dotenv(dotenv_path="../backend/.env")

def get_db_connection():
    db_url = os.environ.get("DATABASE_URL")
    if not db_url:
        raise ValueError("DATABASE_URL must be defined")
    return psycopg2.connect(db_url)

def upsert_job(job_data):
    """
    Inserts a job into the jobs table. Avoids duplicates using external_url.
    job_data dictionary expected keys:
    - title, company_name, location, description, min_experience, max_experience,
    - job_type, work_mode, salary_min, salary_max, company_logo_url,
    - required_skills (list), applicant_count, source, external_url
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = """
    INSERT INTO jobs (
        title, company_name, location, description, 
        min_experience, max_experience, job_type, 
        work_mode, salary_min, salary_max, 
        company_logo_url, required_skills, applicant_count, 
        source, external_url
    ) VALUES (
        %(title)s, %(company_name)s, %(location)s, %(description)s,
        %(min_experience)s, %(max_experience)s, %(job_type)s,
        %(work_mode)s, %(salary_min)s, %(salary_max)s,
        %(company_logo_url)s, %(required_skills)s, %(applicant_count)s,
        %(source)s, %(external_url)s
    )
    ON CONFLICT (external_url) 
    DO UPDATE SET 
        applicant_count = EXCLUDED.applicant_count,
        is_active = true
    RETURNING id;
    """
    
    try:
        cursor.execute(query, job_data)
        result = cursor.fetchone()
        conn.commit()
        return result[0] if result else None
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        cursor.close()
        conn.close()
