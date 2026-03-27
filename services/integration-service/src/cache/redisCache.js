const Redis = require('ioredis');
const logger = require('../../../../shared/utils/logger');

const redisUrl = process.env.REDIS_URL || 'redis://:changeme@localhost:6379';

const redis = new Redis(redisUrl);

redis.on('error', (err) => {
  logger.error('Redis connection error in integration-service', { err });
});

const SIX_HOURS_SECONDS = 6 * 60 * 60;

async function get(key) {
  const value = await redis.get(key);
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

async function setWithTTL(key, value, ttlSeconds = SIX_HOURS_SECONDS) {
  const payload = JSON.stringify(value);
  await redis.set(key, payload, 'EX', ttlSeconds);
}

async function del(key) {
  await redis.del(key);
}

module.exports = {
  client: redis,
  get,
  setWithTTL,
  del,
};

