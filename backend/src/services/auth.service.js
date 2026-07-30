const jwt = require("jsonwebtoken");
const { env } = require("../config/env");
const authRepository = require("../repositories/auth.repository");
const { verifyGoogleIdToken } = require("./googleAuth");

// Pseudo-redis OTP store in-memory for Phase 11
const otpStore = new Map();

class AuthService {
  async loginWithGoogleToken(tokenStr) {
    const identity = await verifyGoogleIdToken(tokenStr);
    const googleId = identity.googleId;
    let userId = await authRepository.getUserIdByGoogleId(googleId);
    if (!userId) {
      userId = await authRepository.createUserWithGoogle(googleId, identity.phone);
    }
    const token = jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: "7d" });
    return { token, user: { id: userId } };
  }

  async loginWithDevBypass() {
    const devPhone = "000-000-0000";
    let userId = await authRepository.getUserIdByPhone(devPhone);
    if (!userId) {
      userId = await authRepository.createUserWithPhone(devPhone);
    }
    const token = jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: "7d" });
    return { token, user: { id: userId } };
  }

  async sendOtp(phone) {
    if (!phone || phone.length < 5) throw Object.assign(new Error("Valid phone number required"), { statusCode: 400 });
    const otp = "123456"; 
    otpStore.set(phone, { otp, expires: Date.now() + 10 * 60 * 1000 });
    console.log(`\n=========================================\n[TWILIO MOCK] Sent OTP ${otp} to ${phone}\n=========================================\n`);
  }

  async verifyOtp(phone, otpInput) {
    const record = otpStore.get(phone);
    if (!record || record.otp !== otpInput || record.expires < Date.now()) {
      throw Object.assign(new Error("Invalid or expired OTP"), { statusCode: 400 });
    }
    otpStore.delete(phone);
    
    let userId = await authRepository.getUserIdByPhone(phone);
    if (!userId) {
      userId = await authRepository.createUserWithPhone(phone);
    }
    const token = jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: "7d" });
    return { token, user: { id: userId } };
  }
}

module.exports = new AuthService();
