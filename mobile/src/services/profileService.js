import { apiRequest } from "../api";

export const profileService = {
  fetchProfile: (apiBaseUrl, token) =>
    apiRequest(apiBaseUrl, "/profile", { token }),

  updateProfile: (apiBaseUrl, token, payload) =>
    apiRequest(apiBaseUrl, "/profile", { method: "POST", token, body: payload }),

  parseResumeForm: async (apiBaseUrl, token, formData) => {
    const res = await fetch(`${apiBaseUrl.replace(/\/$/, "")}/profile/parse`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error?.message || json.message || "Parse failed");
    return json.data || json;
  },
};
