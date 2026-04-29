const Redis = require('ioredis');
const logger = require('../utils/logger');

let client;

function getClient() {
  if (!client) {
    client = new Redis(process.env.REDIS_URL, { lazyConnect: true });
    client.on('error', (err) => logger.warn('Redis connection error', { err: err.message }));
  }
  return client;
}

const cache = {
  async get(key) {
    try {
      const val = await getClient().get(key);
      return val ? JSON.parse(val) : null;
    } catch {
      return null;
    }
  },
  async set(key, value, ttlSeconds = 21600) { // 6h default
    try {
      await getClient().set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (err) {
      logger.warn('Redis set failed', { err: err.message });
    }
  },
  async del(key) {
    try { await getClient().del(key); } catch { /* ignore */ }
  },
};

module.exports = cache;
