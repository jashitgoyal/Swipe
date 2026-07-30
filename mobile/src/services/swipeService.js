import { apiRequest } from "../api";

export const swipeService = {
  getJobFeed: (apiBaseUrl, token, limit = 20) =>
    apiRequest(apiBaseUrl, `/jobs/feed?limit=${limit}`, { token }),

  recordSwipe: (apiBaseUrl, token, jobId, direction) =>
    apiRequest(apiBaseUrl, "/swipe", {
      method: "POST",
      token,
      body: { job_id: jobId, direction },
    }),
};
