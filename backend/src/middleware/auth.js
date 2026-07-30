const jwt = require("jsonwebtoken");
const { env } = require("../config/env");
const { respondError } = require("../utils/apiResponse");

function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return respondError(res, "Missing or invalid Authorization header", 401);
  }

  const token = header.replace("Bearer ", "");
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = { id: payload.sub };
    return next();
  } catch {
    return respondError(res, "Invalid token", 401);
  }
}

module.exports = { auth };
