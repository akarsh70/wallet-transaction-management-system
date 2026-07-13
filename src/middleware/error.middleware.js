const ApiError = require('../utils/ApiError');
const { failure } = require('../utils/response');
const logger = require('../logger');

function notFoundHandler(req, res) {
  return failure(res, 404, 'Resource not found');
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof ApiError) {
    if (err.statusCode >= 500) {
      logger.error('operational_error', { message: err.message, stack: err.stack });
    }
    return failure(res, err.statusCode, err.message, err.details);
  }

  logger.error('unhandled_error', { message: err.message, stack: err.stack });
  return failure(res, 500, 'Internal server error');
}

module.exports = { notFoundHandler, errorHandler };
