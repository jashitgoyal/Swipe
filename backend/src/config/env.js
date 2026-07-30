const dotenv = require("dotenv");

dotenv.config();

const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  dbUrl: process.env.DATABASE_URL || "",
  jwtSecret: process.env.JWT_SECRET || "change-me-in-production",
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  logLevel: process.env.LOG_LEVEL || "info",
  swaggerEnabled: process.env.SWAGGER_ENABLED !== "false",
};

module.exports = { env };
