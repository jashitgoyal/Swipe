/**
 * Standard JSON envelope for API responses.
 * { status: HTTP status code, message: string, data: payload | null }
 */
function respondSuccess(res, data, message = "Request successful", statusCode = 200) {
  return res.status(statusCode).json({
    status: statusCode,
    message,
    data,
  });
}

function respondError(res, message, statusCode = 400, data = null) {
  return res.status(statusCode).json({
    status: statusCode,
    message,
    data,
  });
}

module.exports = { respondSuccess, respondError };
