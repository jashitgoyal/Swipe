const { pool } = require("../db/pool");

class JobsRepository {
  async getRecommendedJobs(userId, limit, cursorDate) {
    const params = [userId, limit];
    let cursorSql = "";
    if (cursorDate && !Number.isNaN(cursorDate.getTime())) {
      params.push(cursorDate.toISOString());
      cursorSql = ` AND j.created_at < $3 `;
    }

    const result = await pool.query(
      `SELECT j.*,
              (je.embedding <=> ue.embedding) AS vector_distance
       FROM jobs j
       LEFT JOIN job_embeddings je ON j.id = je.job_id
       LEFT JOIN user_embeddings ue ON ue.user_id = $1
       WHERE j.is_active = true
       AND j.id NOT IN (SELECT job_id FROM swipes WHERE user_id = $1)
       ${cursorSql}
       ORDER BY vector_distance ASC NULLS LAST, j.created_at DESC
       LIMIT $2`,
      params
    );
    return result.rows;
  }

  async getProfileForMatch(userId) {
    const profile = await pool.query(
      "SELECT role, experience_level, location, skills FROM profiles WHERE user_id = $1 LIMIT 1",
      [userId]
    );
    return profile.rows[0] || {};
  }
}

module.exports = new JobsRepository();
