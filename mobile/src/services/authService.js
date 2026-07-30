import { apiRequest } from "../api";

export const authService = {
  loginWithGoogle: (apiBaseUrl, idToken) =>
    apiRequest(apiBaseUrl, "/auth/login", { 
      method: "POST", 
      body: { provider: "google", token: idToken } 
    }),

  devLogin: (apiBaseUrl) =>
    apiRequest(apiBaseUrl, "/auth/dev-login", { method: "POST" }),

  sendOtp: (apiBaseUrl, phone) =>
    apiRequest(apiBaseUrl, "/auth/send-otp", { method: "POST", body: { phone } }),

  verifyOtp: (apiBaseUrl, phone, otp) =>
    apiRequest(apiBaseUrl, "/auth/verify-otp", { method: "POST", body: { phone, otp } }),
};
