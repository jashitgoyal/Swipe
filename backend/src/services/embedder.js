const { GoogleGenerativeAI } = require("@google/generative-ai");

function getGenAI() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing");
  }
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

async function generateProfileEmbedding(profileText) {
  if (!profileText || typeof profileText !== "string") return null;
  try {
    const genAI = getGenAI();
    // Using gemini-embedding-001 mapping to the python framework
    const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
    const result = await model.embedContent(profileText);
    return result.embedding.values.slice(0, 768);
  } catch (error) {
    console.error("GenAI embedding generation failed:", error.message);
    return null;
  }
}

module.exports = { generateProfileEmbedding };
