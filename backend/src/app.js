const express = require("express");
const crypto = require("crypto");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const pinoHttp = require("pino-http");
const swaggerUi = require("swagger-ui-express");
const { authRouter } = require("./routes/auth");
const { profileRouter } = require("./routes/profile");
const { jobsRouter } = require("./routes/jobs");
const { swipeRouter } = require("./routes/swipe");
const { notificationsRouter } = require("./routes/notifications");
const { devGoogleLoginRouter } = require("./routes/devGoogleLogin");
const { env } = require("./config/env");
const { logger } = require("./config/logger");
const { swaggerSpec } = require("./docs/swagger");
const { respondSuccess, respondError } = require("./utils/apiResponse");

const app = express();

app.disable("x-powered-by");
app.use(cors());

// Dev Google sign-in page must load accounts.google.com scripts without Helmet CSP blocking them.
app.use("/dev", devGoogleLoginRouter);

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com", "https://fonts.googleapis.com"],
      imgSrc: ["'self'", "data:", "https://res.cloudinary.com", "https://unpkg.com", "https://validator.swagger.io"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      connectSrc: ["'self'"]
    }
  }
}));
app.use(compression());
app.use(
  pinoHttp({
    logger,
    genReqId: (req, _res) => req.headers["x-request-id"] || crypto.randomUUID(),
    customLogLevel: (_req, res, err) => {
      if (err || res.statusCode >= 500) return "error";
      if (res.statusCode >= 400) return "warn";
      return "info";
    },
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => {
  respondSuccess(res, { status: "ok" }, "Request successful");
});

app.use("/auth", authRouter);
app.use("/profile", profileRouter);
app.use("/jobs", jobsRouter);
app.use("/swipe", swipeRouter);
app.use("/notifications", notificationsRouter);
if (env.swaggerEnabled) {
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

const { errorHandler } = require("./middlewares/errorHandler");

app.use(errorHandler);

module.exports = { app };
