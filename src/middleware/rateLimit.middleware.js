const { RateLimiterRedis } = require('rate-limiter-flexible');
const redisClient = require('../redis/client');
const { failure } = require('../utils/response');

function createLimiter({ keyPrefix, points, duration }) {
  return new RateLimiterRedis({
    storeClient: redisClient,
    keyPrefix,
    points,
    duration
  });
}

function buildMiddleware(limiter, resolveKey) {
  return async (req, res, next) => {
    try {
      await limiter.consume(resolveKey(req));
      return next();
    } catch (rejection) {
      if (rejection instanceof Error) {
        return next(rejection);
      }
      const retryAfterSeconds = Math.ceil(rejection.msBeforeNext / 1000) || 1;
      res.set('Retry-After', String(retryAfterSeconds));
      return failure(res, 429, 'Too many requests, please try again later');
    }
  };
}

const loginLimiter = createLimiter({ keyPrefix: 'rl:login', points: 5, duration: 60 });
const transferLimiter = createLimiter({ keyPrefix: 'rl:transfer', points: 20, duration: 60 });
const publicLimiter = createLimiter({ keyPrefix: 'rl:public', points: 100, duration: 60 });

const loginRateLimiter = buildMiddleware(loginLimiter, (req) => req.ip);
const transferRateLimiter = buildMiddleware(transferLimiter, (req) => `user:${req.user.id}`);
const publicRateLimiter = buildMiddleware(publicLimiter, (req) => req.ip);

module.exports = { loginRateLimiter, transferRateLimiter, publicRateLimiter };
