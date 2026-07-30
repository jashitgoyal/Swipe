const fs = require("fs/promises");
const path = require("path");
const { pool } = require("../src/db/pool");

async function runSqlFile(filename) {
  const filePath = path.join(__dirname, "..", "sql", filename);
  const sql = await fs.readFile(filePath, "utf8");
  await pool.query(sql);
}

async function main() {
  await runSqlFile("schema.sql");
  try {
    await runSqlFile("schema_embeddings.sql");
    console.log("pgvector: embedding tables created.");
  } catch (error) {
    console.warn("pgvector: skipped (install pgvector and re-run db:init).", error.message);
  }
  await runSqlFile("seed.sql");
  console.log("Database initialized (schema + seed).");
  await pool.end();
}

main().catch(async (error) => {
  console.error("Database initialization failed:", error.message);
  await pool.end();
  process.exit(1);
});
