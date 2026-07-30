class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

class SwipeLimitError extends AppError {
  constructor() {
    super("Daily swipe limit reached", 422, "SWIPE_LIMIT_EXCEEDED");
  }
}

class UnauthorizedError extends AppError {
  constructor() {
    super("Authentication required", 401, "UNAUTHORIZED");
  }
}

class NotFoundError extends AppError {
  constructor(resource) {
    super(`${resource} not found`, 404, "NOT_FOUND");
  }
}

function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    console.warn("app_error:", { code: err.code, message: err.message, requestId: req.id });
    return res.status(err.statusCode).json({ success: false, error: { code: err.code, message: err.message } });
  }

  if (err.statusCode) {
    console.warn("status_error:", err.message);
    return res.status(err.statusCode).json({ success: false, error: { code: "STATUS_ERROR", message: err.message } });
  }

  // Catch generic Zod errors if they leak
  if (err.name === "ZodError") {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", details: err.flatten() }});
  }

  console.error("unhandled_error:", { message: err.message, stack: err.stack, requestId: req.id });
  res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Something went wrong on our end" } });
}

module.exports = {
  AppError,
  SwipeLimitError,
  UnauthorizedError,
  NotFoundError,
  errorHandler,
};
