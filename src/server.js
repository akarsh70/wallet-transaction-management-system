const app = require('./app');
const config = require('./config');
const logger = require('./logger');
const { pool } = require('./config/db');
const redisClient = require('./redis/client');

const server = app.listen(config.port, () => {
  logger.info(`Server listening on port ${config.port}`);
});

async function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down`);
  server.close(async () => {
    await pool.end().catch(() => {});
    await redisClient.quit().catch(() => {});
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  logger.error('unhandledRejection', { reason: String(reason) });
});
process.on('uncaughtException', (error) => {
  logger.error('uncaughtException', { message: error.message, stack: error.stack });
  process.exit(1);
});

module.exports = server;
