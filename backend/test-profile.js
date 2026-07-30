require("dotenv").config();
const { pool } = require("./src/db/pool");
const { generateProfileEmbedding } = require("./src/services/embedder");

(async () => {
  try {
    console.log("Generating vector...");
    const vector = await generateProfileEmbedding("React Developer from Delhi");
    console.log("Vector generated. Length:", vector ? vector.length : "null");
    
    console.log("Inserting into DB...");
    const result = await pool.query(
        "INSERT INTO user_embeddings (user_id, embedding) VALUES ($1, $2) ON CONFLICT (user_id) DO UPDATE SET embedding = EXCLUDED.embedding RETURNING *",
        ["42eb244b-6dfa-4649-8926-024f74fa472c", `[${vector.join(",")}]`]
    );
    console.log("Successfully saved vector:", result.rowCount);
  } catch (error) {
    console.error("Insertion Failed:", error);
  } finally {
    pool.end();
  }
})();
