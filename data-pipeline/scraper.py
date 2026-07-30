import os
import re
from apify_client import ApifyClient
from dotenv import load_dotenv
from db import upsert_job, get_db_connection
from embedder import embed_job_for_db

load_dotenv(dotenv_path="../backend/.env")

APIFY_API_TOKEN = os.environ.get("APIFY_API_TOKEN", "")

def run_linkedin_scraper():
    """
    Trigger Apify actor to scrape Indian Developer jobs on LinkedIn
    and injest them into our Postgres DB.
    """
    if not APIFY_API_TOKEN:
        print("Scraper omitted: No APIFY_API_TOKEN found in environment.")
        return

    client = ApifyClient(APIFY_API_TOKEN)
    
    # Configure run input for cheap_scraper/linkedin-job-scraper
    run_input = {
        "keyword": ["React Developer", "Node.js Developer"],
        "location": "India",
        "maxItems": 150, # Minimum required for this actor
        "saveOnlyUniqueItems": True,
        "enrichCompanyData": False
    }
    
    print("Starting Apify LinkedIn scraper run. This might take a minute depending on maxItems...")
    run = client.actor("cheap_scraper/linkedin-job-scraper").call(run_input=run_input)
    
    print("Run finished! Fetching results...")
    items = list(client.dataset(run["defaultDatasetId"]).iterate_items())
    
    print(f"Scraped {len(items)} jobs!")
    
    # Parse and insert results cleanly
    conn = get_db_connection()
    for item in items:
        # Try to parse applicant int safely
        app_count = 0
        raw_apps = item.get("applicationsCount") or ""
        if raw_apps:
            numbers = re.findall(r'\d+', str(raw_apps))
            if numbers:
                app_count = int(numbers[0])
                
        # Parse salary if exists
        sal_min, sal_max = None, None
        salary_info = item.get("salaryInfo", [])
        if len(salary_info) == 2:
            try:
                sal_min = int(float(str(salary_info[0]).replace('$', '').replace(',', '')))
                sal_max = int(float(str(salary_info[1]).replace('$', '').replace(',', '')))
            except ValueError:
                pass

        job_data = {
            "title": item.get("jobTitle", "Unknown Role"),
            "company_name": item.get("companyName", "Unknown Company"),
            "location": item.get("location"),
            "description": item.get("jobDescription", ""),
            "min_experience": 0, 
            "max_experience": 5, 
            "job_type": item.get("contractType", "Full-time"),
            "work_mode": item.get("workType"),
            "salary_min": sal_min,
            "salary_max": sal_max,
            "company_logo_url": item.get("companyLogo"),
            "required_skills": [], 
            "applicant_count": app_count,
            "source": "LinkedIn via cheap_scraper",
            "external_url": item.get("jobUrl") or item.get("applyUrl") or f"https://linkedin.com/{os.urandom(4).hex()}"
        }
        
        job_id = upsert_job(job_data)
        if job_id:
            print(f"Ingested job: {job_data['title']} at {job_data['company_name']}")
            # Use OpenAI to get semantic vector
            combined_text = f"{job_data['title']} at {job_data['company_name']}. {job_data['description']}"
            embed_job_for_db(job_id, combined_text, conn)

    conn.close()

if __name__ == "__main__":
    run_linkedin_scraper()
