const { pool } = require("../db/pool");

class AuthRepository {
  async getUserIdByGoogleId(googleId) {
    const result = await pool.query("SELECT id FROM users WHERE google_id = $1 LIMIT 1", [googleId]);
    return result.rows[0]?.id;
  }

  async getUserIdByPhone(phone) {
    const result = await pool.query("SELECT id FROM users WHERE phone = $1 LIMIT 1", [phone]);
    return result.rows[0]?.id;
  }

  async createUserWithGoogle(googleId, phone) {
    const result = await pool.query("INSERT INTO users (google_id, phone) VALUES ($1, $2) RETURNING id", [googleId, phone]);
    return result.rows[0].id;
  }

  async createUserWithPhone(phone) {
    const result = await pool.query("INSERT INTO users (phone) VALUES ($1) RETURNING id", [phone]);
    return result.rows[0].id;
  }
}

module.exports = new AuthRepository();
