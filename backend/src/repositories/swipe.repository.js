const { pool } = require("../db/pool");

class SwipeRepository {
  async getJobById(jobId) {
    const result = await pool.query("SELECT * FROM jobs WHERE id = $1 AND is_active = true LIMIT 1", [jobId]);
    return result.rows[0];
  }

  async upsertSwipe(userId, jobId, direction) {
    await pool.query(
      `INSERT INTO swipes (user_id, job_id, direction)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, job_id)
       DO UPDATE SET direction = EXCLUDED.direction, created_at = now()`,
      [userId, jobId, direction]
    );
  }

  async getProfileForMatch(userId) {
    const result = await pool.query(
      "SELECT role, experience_level, location, skills FROM profiles WHERE user_id = $1 LIMIT 1",
      [userId]
    );
    return result.rows[0] || {};
  }

  async countDailySwipes(userId) {
    const result = await pool.query(
      `SELECT COUNT(*) FROM swipes 
       WHERE user_id = $1 
         AND created_at >= CURRENT_DATE`,
      [userId]
    );
    return parseInt(result.rows[0].count, 10);
  }
}

module.exports = new SwipeRepository();
