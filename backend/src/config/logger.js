const pino = require("pino");
const { env } = require("./env");

const isDev = env.nodeEnv !== "production";

const logger = pino({
  level: env.logLevel,
  transport: isDev
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:standard",
          ignore: "pid,hostname",
        },
      }
    : undefined,
});

module.exports = { logger };
