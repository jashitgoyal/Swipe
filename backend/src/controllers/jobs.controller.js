const jobsService = require("../services/jobs.service");
const { respondSuccess } = require("../utils/apiResponse");

class JobsController {
  async getFeed(req, res, next) {
    try {
      const limit = req.query.limit;
      const cursor = req.query.cursor;
      
      const response = await jobsService.getJobFeed(req.user.id, limit, cursor);
      return respondSuccess(res, response, "Request successful");
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new JobsController();
