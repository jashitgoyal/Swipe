const { pool } = require("../db/pool");
const { logger } = require("../config/logger");

function startCronJobs() {
  const ONE_HOUR = 60 * 60 * 1000;
  setInterval(async () => {
    try {
      const res = await pool.query(
        "UPDATE jobs SET is_active = false WHERE created_at < NOW() - INTERVAL '30 days' AND is_active = true"
      );
      if (res.rowCount > 0) {
        logger.info(`Cron: Purged ${res.rowCount} expired jobs.`);
      }
    } catch (e) {
      logger.error({ err: e }, "Cron failed to purge expired jobs");
    }
  }, ONE_HOUR);
}

module.exports = { startCronJobs };
