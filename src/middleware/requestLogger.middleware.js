const logger = require('../logger');

function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    logger.info('request', {
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      responseTimeMs: Number(durationMs.toFixed(2)),
      ip: req.ip,
      userId: req.user ? req.user.id : null
    });
  });

  next();
}

module.exports = requestLogger;
