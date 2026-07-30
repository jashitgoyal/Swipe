const jobsRepository = require("../repositories/jobs.repository");
const { computeMatch } = require("./match");

class JobsService {
  async getJobFeed(userId, limit, cursorString) {
    const safeLimit = Math.min(Number(limit) || 20, 50);
    const cursorDate = cursorString ? new Date(cursorString) : null;

    const jobs = await jobsRepository.getRecommendedJobs(userId, safeLimit, cursorDate);
    const profile = await jobsRepository.getProfileForMatch(userId);

    const feed = jobs.map((job) => {
      const distance = job.vector_distance != null ? Number(job.vector_distance) : null;
      const match = computeMatch(profile, job, distance);
      
      return {
        job_id: job.id,
        title: job.title,
        company_name: job.company_name,
        location: job.location,
        company_logo_url: job.company_logo_url,
        salary_min: job.salary_min,
        salary_max: job.salary_max,
        work_mode: job.work_mode,
        applicant_count: job.applicant_count,
        match_score: Number((match.score / 100).toFixed(2)),
        match_label: match.label,
        reason: match.reason,
      };
    });

    return feed;
  }
}

module.exports = new JobsService();
