require("dotenv").config();
const { pool } = require("./src/db/pool");
const { generateProfileEmbedding } = require("./src/services/embedder");

(async () => {
  try {
    const jobs = await pool.query("SELECT id, title, company_name, description FROM jobs WHERE id NOT IN (SELECT job_id FROM job_embeddings)");
    console.log(`Found ${jobs.rows.length} un-embedded jobs.`);
    
    for (const job of jobs.rows) {
      const text = `${job.title} at ${job.company_name}. ${job.description || ""}`.substring(0, 10000);
      const vector = await generateProfileEmbedding(text);
      if (vector && vector.length === 768) {
        await pool.query("INSERT INTO job_embeddings (job_id, embedding) VALUES ($1, $2)", [job.id, `[${vector.join(",")}]`]);
        console.log(`Embedded and saved: ${job.title}`);
      }
    }
    console.log("Backfill complete.");
  } catch (error) {
    console.error("Backfill failed:", error);
  } finally {
    pool.end();
  }
})();
