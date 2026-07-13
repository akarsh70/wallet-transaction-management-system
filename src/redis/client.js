const Redis = require('ioredis');
const config = require('../config');
const logger = require('../logger');

const redisClient = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
  maxRetriesPerRequest: null,
  enableReadyCheck: true
});

redisClient.on('connect', () => logger.info('Redis connected'));
redisClient.on('error', (error) => logger.error('Redis error', { message: error.message }));

module.exports = redisClient;
