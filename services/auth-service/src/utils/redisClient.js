const Redis = require('ioredis');
const logger = require('../../../../shared/utils/logger');

const redisUrl = process.env.REDIS_URL || 'redis://:changeme@localhost:6379';

const redis = new Redis(redisUrl);

redis.on('error', (err) => {
  logger.error('Redis error in auth-service', { err });
});

module.exports = redis;

