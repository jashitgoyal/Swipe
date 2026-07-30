const swipeRepository = require("../repositories/swipe.repository");
const { computeMatch } = require("./match"); 

class SwipeService {
  async recordSwipe(userId, jobId, direction) {
    const dailyCount = await swipeRepository.countDailySwipes(userId);
    if (dailyCount >= 30) {
      throw Object.assign(new Error("Daily swipe limit reached. Come back tomorrow!"), { statusCode: 429 });
    }

    const job = await swipeRepository.getJobById(jobId);
    if (!job) {
      throw Object.assign(new Error("Job not found"), { statusCode: 404 });
    }

    await swipeRepository.upsertSwipe(userId, jobId, direction);

    const profile = await swipeRepository.getProfileForMatch(userId);
    const match = computeMatch(profile, job);

    return {
      status: "recorded",
      match_score: Number((match.score / 100).toFixed(2)),
      match_label: match.label,
      feedback: direction === "right" ? "Interest sent" : "Preference updated",
    };
  }
}

module.exports = new SwipeService();
