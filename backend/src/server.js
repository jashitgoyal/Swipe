const { app } = require("./app");
const { env } = require("./config/env");
const { pool } = require("./db/pool");
const { logger } = require("./config/logger");
const { startCronJobs } = require("./utils/cronJobs");

async function start() {
  if (!env.dbUrl) {
    throw new Error("DATABASE_URL is required to start server");
  }

  const client = await pool.connect();
  try {
    const ping = await client.query("SELECT 1 AS ok");
    const info = await client.query(
      "SELECT current_database() AS database, current_user AS db_user, inet_server_addr() AS server_addr, version() AS version",
    );
    const row = info.rows[0] || {};
    logger.info(
      {
        ok: ping.rows[0]?.ok === 1,
        database: row.database,
        dbUser: row.db_user,
        serverAddr: row.server_addr,
        pgVersion: typeof row.version === "string" ? row.version.split(" ").slice(0, 2).join(" ") : row.version,
      },
      "Database connection OK",
    );
  } finally {
    client.release();
  }

  const server = app.listen(env.port, "0.0.0.0", () => {
    logger.info({ port: env.port, host: "0.0.0.0" }, "Backend started securely accepting external LAN traffic");
    startCronJobs();
  });

  const shutdown = async (signal) => {
    logger.info({ signal }, "Graceful shutdown started");
    server.close(async () => {
      await pool.end();
      logger.info("HTTP server and DB pool closed");
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((error) => {
  logger.error({ err: error }, "Failed to start server");
  process.exit(1);
});
