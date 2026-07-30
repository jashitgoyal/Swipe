const { z } = require("zod");
const swipeService = require("../services/swipe.service");
const { respondSuccess, respondError } = require("../utils/apiResponse");

const swipeSchema = z.object({
  job_id: z.string().uuid(),
  direction: z.enum(["left", "right"]),
});

class SwipeController {
  async recordSwipe(req, res, next) {
    try {
      const parsed = swipeSchema.safeParse(req.body);
      if (!parsed.success) {
        return respondError(res, "Validation failed", 400, parsed.error.flatten());
      }
      
      const { job_id, direction } = parsed.data;
      const result = await swipeService.recordSwipe(req.user.id, job_id, direction);
      
      return respondSuccess(res, result, "Swipe recorded successfully");
    } catch (error) {
       if (error.statusCode) return respondError(res, error.message, error.statusCode);
       return next(error);
    }
  }
}

module.exports = new SwipeController();
