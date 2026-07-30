const profileRepository = require("../repositories/profile.repository");
const { GoogleGenerativeAI } = require("@google/generative-ai");

class ProfileService {
  async getProfile(userId) {
    return await profileRepository.getProfileByUserId(userId);
  }

  async updateProfile(userId, profileData) {
    await profileRepository.upsertProfile(userId, profileData);
    await this.recomputeProfileStrength(userId);
    return { status: "updated" };
  }

  async processResumeText(userId, text) {
    const inferredSkills = this.inferSkillsFromText(text || "");
    await profileRepository.addSkills(userId, inferredSkills);
    const strength = await this.recomputeProfileStrength(userId);
    const profile = await profileRepository.getProfileByUserId(userId);
    return {
      status: "processed",
      profile_strength: strength,
      skills: profile?.skills || [],
    };
  }

  async recomputeProfileStrength(userId) {
    const p = await profileRepository.getProfileByUserId(userId);
    if (!p) return 0;

    let strength = 0;
    if (p.role) strength += 15;
    if (p.experience_level) strength += 15;
    if (p.location) strength += 10;
    if (Array.isArray(p.skills) && p.skills.length) strength += 30;
    if (p.bio) strength += 10;
    if (p.resume_url) strength += 20;
    if (strength > 100) strength = 100;

    await profileRepository.updateProfileStrength(userId, strength);

    const profileText = [p.role, p.experience_level, p.location, (p.skills || []).join(", "), p.bio]
      .filter(Boolean)
      .join(". ");
      
    if (profileText.length > 5) {
      const { generateProfileEmbedding } = require("./embedder");
      const vector = await generateProfileEmbedding(profileText);
      if (vector) {
        await profileRepository.upsertUserEmbedding(userId, `[${vector.join(",")}]`);
      }
    }
    return strength;
  }

  inferSkillsFromText(text) {
    const dictionary = ["React", "Node", "MongoDB", "PostgreSQL", "TypeScript", "JavaScript", "Redis", "Docker", "AWS", "Python", "Java", "Go", "Kubernetes", "Next.js", "Express", "GraphQL"];
    const lower = text.toLowerCase();
    return dictionary.filter((skill) => lower.includes(skill.toLowerCase()));
  }

  async parseResume(text, fileBuffer, hasFile) {
    if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY missing");
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    let processedText = text;
    if (hasFile) {
       if (typeof global.DOMMatrix === "undefined") {
         global.DOMMatrix = class DOMMatrix {};
       }
       const pdfParse = require("pdf-parse");
       try {
         const data = await pdfParse(fileBuffer);
         processedText = processedText ? processedText + "\n\n" + data.text : data.text;
       } catch (e) {
         throw Object.assign(new Error("Failed to read PDF file format"), { statusCode: 400 });
       }
    }

    if (!processedText || typeof processedText !== "string" || processedText.trim().length === 0) {
      throw Object.assign(new Error("Missing text payload or valid PDF document"), { statusCode: 400 });
    }
    
    const prompt = `Extract profile data from the attached PDF resume or the unstructured bio text.
    Return a strictly valid JSON object with exactly these keys:
    {
      "role": "Single brief professional job title matching their skillset",
      "experience_level": 0, // integer representing total years of experience
      "location": "City, Country or Remote",
      "skills": ["Array", "of", "top 5-10 technical", "skills"],
      "education": [{"institution": "University Name", "degree": "B.S. CS etc", "year": "2024"}],
      "projects": [{"title": "Project Name", "description": "Short explanation", "url": "Link if present"}],
      "experience": [{"company": "Company Name", "role": "Job Title", "duration": "e.g. 2020-2023", "description": "What they did"}]
    }`;

    let contentParts = [
      { text: prompt },
      { text: `\n\nText block to parse:\n${processedText.substring(0, 30000)}` }
    ];

    const modelsToTry = [
      { name: "gemini-1.5-flash-latest", json: true },
      { name: "gemini-1.5-pro-latest", json: true },
      { name: "gemini-1.5-flash", json: true },
      { name: "gemini-1.5-pro", json: true },
      { name: "gemini-pro", json: false } 
    ];

    let result = null;
    let lastError = null;

    for (const modelConfig of modelsToTry) {
      try {
        console.log(`[Gemini] Trying model: ${modelConfig.name}`);
        const model = genAI.getGenerativeModel({
          model: modelConfig.name,
          ...(modelConfig.json ? { generationConfig: { responseMimeType: "application/json" } } : {})
        });
        
        let localContentParts = [...contentParts];
        if (!modelConfig.json) {
           localContentParts[0].text += "\nIMPORTANT: RETURN ONLY VALID JSON. NO MARKDOWN. NO CODE BLOCKS.";
        }

        result = await model.generateContent(localContentParts);
        if (result) break;
      } catch (err) {
        lastError = err;
        console.warn(`[Gemini] Model ${modelConfig.name} failed:`, err.message);
      }
    }

    if (!result) {
      console.error("[Gemini] All models exhausted and failed.", lastError);
      throw Object.assign(new Error(`Google API key restricted: ${lastError?.message}`), { statusCode: 500 });
    }

    let rawJson = result.response.text();
    rawJson = rawJson.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const parsed = JSON.parse(rawJson);
    
    if (typeof parsed.experience_level === 'number') {
      parsed.experience_level = parsed.experience_level.toString();
    }
    return parsed;
  }
}

module.exports = new ProfileService();
