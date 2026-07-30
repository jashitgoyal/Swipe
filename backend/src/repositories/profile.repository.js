const { pool } = require("../db/pool");

class ProfileRepository {
  async getProfileByUserId(userId) {
    const result = await pool.query(
      "SELECT role, experience_level, location, skills, profile_strength, bio, resume_url FROM profiles WHERE user_id = $1 LIMIT 1",
      [userId]
    );
    return result.rows[0] || null;
  }

  async upsertProfile(userId, data) {
    const { role, experience_level, location, skills, bio, education, projects, experience } = data;
    await pool.query(
      `INSERT INTO profiles (user_id, role, experience_level, location, skills, bio, education, projects, experience, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())
       ON CONFLICT (user_id)
       DO UPDATE SET
         role = EXCLUDED.role,
         experience_level = EXCLUDED.experience_level,
         location = EXCLUDED.location,
         skills = EXCLUDED.skills,
         bio = EXCLUDED.bio,
         education = EXCLUDED.education,
         projects = EXCLUDED.projects,
         experience = EXCLUDED.experience,
         updated_at = now()`,
      [
        userId,
        role || null,
        experience_level || null,
        location || null,
        skills || [],
        bio || null,
        education ? JSON.stringify(education) : "[]",
        projects ? JSON.stringify(projects) : "[]",
        experience ? JSON.stringify(experience) : "[]"
      ]
    );
  }

  async updateProfileStrength(userId, strength) {
    await pool.query(
      "UPDATE profiles SET profile_strength = $2, updated_at = now() WHERE user_id = $1",
      [userId, strength]
    );
  }

  async addSkills(userId, skillArray) {
    await pool.query(
      "INSERT INTO profiles (user_id, skills) VALUES ($1, $2) ON CONFLICT (user_id) DO NOTHING",
      [userId, skillArray]
    );
    await pool.query(
      `UPDATE profiles
       SET skills = (
         SELECT ARRAY(
           SELECT DISTINCT x
           FROM unnest(COALESCE(skills, '{}') || $2::text[]) AS t(x)
         )
       ),
       resume_url = COALESCE(resume_url, 'processed-inline'),
       updated_at = now()
       WHERE user_id = $1`,
      [userId, skillArray]
    );
  }

  async upsertUserEmbedding(userId, embeddingVectorString) {
    await pool.query(
      "INSERT INTO user_embeddings (user_id, embedding) VALUES ($1, $2) ON CONFLICT (user_id) DO UPDATE SET embedding = EXCLUDED.embedding",
      [userId, embeddingVectorString]
    );
  }
}

module.exports = new ProfileRepository();
