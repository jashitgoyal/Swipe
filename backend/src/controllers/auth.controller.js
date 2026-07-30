const { z } = require("zod");
const authService = require("../services/auth.service");
const { respondSuccess, respondError } = require("../utils/apiResponse");

const loginSchema = z.object({
  provider: z.literal("google"),
  token: z.string().min(1),
});

class AuthController {
  async login(req, res, next) {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        return respondError(res, "Validation failed", 400, parsed.error.flatten());
      }
      const data = await authService.loginWithGoogleToken(parsed.data.token);
      return respondSuccess(res, data, "Login successful", 200);
    } catch (error) {
      if (error.statusCode) return respondError(res, error.message, error.statusCode);
      if (error.message && error.message.toLowerCase().includes("token")) {
        return respondError(res, "Invalid or expired Google token", 401);
      }
      return next(error);
    }
  }

  async devLogin(req, res, next) {
    try {
      const data = await authService.loginWithDevBypass();
      return respondSuccess(res, data, "Dev Login successful", 200);
    } catch (error) {
      return next(error);
    }
  }

  async sendOtp(req, res, next) {
    try {
      await authService.sendOtp(req.body.phone);
      return respondSuccess(res, null, "OTP sent successfully", 200);
    } catch (error) {
      if (error.statusCode) return respondError(res, error.message, error.statusCode);
      return next(error);
    }
  }

  async verifyOtp(req, res, next) {
    try {
      const data = await authService.verifyOtp(req.body.phone, req.body.otp);
      return respondSuccess(res, data, "Login successful", 200);
    } catch (error) {
      if (error.statusCode) return respondError(res, error.message, error.statusCode);
      return next(error);
    }
  }
}

module.exports = new AuthController();
