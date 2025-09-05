import IORedis from 'ioredis';
import config from '../../src/config/index.js';

export function createRedis(opts = {}) {
  return new IORedis(config.REDIS_URL, {
    maxRetriesPerRequest: null,
    ...opts,
  });
}

export function createRedisForBull() {
  return createRedis({
    retryStrategy(times) {
      const delay = Math.min(200 + times * 100, 2000);
      return delay;
    },
  });
}

const defaultRedis = createRedis();
export default defaultRedis;
