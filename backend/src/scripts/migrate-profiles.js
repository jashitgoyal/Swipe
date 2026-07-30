const { pool } = require("../db/pool");

async function migrate() {
  try {
    console.log("Running DB Schema Migration for Profile Arrays...");
    await pool.query("ALTER TABLE profiles ADD COLUMN IF NOT EXISTS education JSONB DEFAULT '[]'::jsonb;");
    await pool.query("ALTER TABLE profiles ADD COLUMN IF NOT EXISTS projects JSONB DEFAULT '[]'::jsonb;");
    await pool.query("ALTER TABLE profiles ADD COLUMN IF NOT EXISTS experience JSONB DEFAULT '[]'::jsonb;");
    console.log("Migration successful!");
  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    process.exit(0);
  }
}

migrate();
