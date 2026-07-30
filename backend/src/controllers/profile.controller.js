const { z } = require("zod");
const profileService = require("../services/profile.service");
const { respondSuccess, respondError } = require("../utils/apiResponse");

const profileSchema = z.object({
  role: z.string().optional(),
  experience_level: z.string().optional(),
  location: z.string().optional(),
  skills: z.array(z.string()).optional(),
  bio: z.string().optional(),
  education: z.array(z.any()).optional(),
  projects: z.array(z.any()).optional(),
  experience: z.array(z.any()).optional(),
});

class ProfileController {
  async getProfile(req, res, next) {
    try {
      const profile = await profileService.getProfile(req.user.id);
      if (!profile) {
        return respondSuccess(res, {}, "Request successful");
      }
      return respondSuccess(res, profile, "Request successful");
    } catch (error) {
      return next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const parsed = profileSchema.safeParse(req.body);
      if (!parsed.success) {
        return respondError(res, "Validation failed", 400, parsed.error.flatten());
      }
      const data = await profileService.updateProfile(req.user.id, parsed.data);
      return respondSuccess(res, data, "Profile updated successfully");
    } catch (error) {
      return next(error);
    }
  }

  async processResume(req, res, next) {
    try {
      const resumeText = (req.body.resume_text || "").toString();
      const data = await profileService.processResumeText(req.user.id, resumeText);
      return respondSuccess(res, data, "Resume processed successfully");
    } catch (error) {
      return next(error);
    }
  }

  async parseResume(req, res, next) {
    try {
      const text = req.body.text || "";
      const fileBuffer = req.file ? req.file.buffer : null;
      const hasFile = req.file && req.file.mimetype === "application/pdf";
      
      const parsedData = await profileService.parseResume(text, fileBuffer, hasFile);
      return respondSuccess(res, parsedData, "Parsed successfully", 200);
    } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message });
      }
      return next(error);
    }
  }
}

module.exports = new ProfileController();
