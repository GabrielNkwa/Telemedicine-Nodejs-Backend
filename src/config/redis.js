import Redis from "ioredis";

const redisClient = new Redis(process.env.REDIS_URL || "redis://127.0.0.1:6379", {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  retryStrategy: (times) => {
    if (times > 3) return null;
    return Math.min(times * 50, 2000);
  }
});

let isRedisConnected = false;
let redisErrorLogged = false;

redisClient.on("connect", () => {
  isRedisConnected = true;
  redisErrorLogged = false;
  console.log("Redis connected successfully");
});

redisClient.on("error", (err) => {
  isRedisConnected = false;
  if (!redisErrorLogged) {
    console.warn(`Redis connection failed. Rate limiting and caching will be disabled. ${err.message}`);
    redisErrorLogged = true;
  }
});

const safeRedis = new Proxy(redisClient, {
  get: (target, prop) => {
    const value = target[prop];
    if (typeof value === 'function') {
      return (...args) => {
        if (!isRedisConnected) return Promise.resolve(null);
        return value.apply(target, args).catch(err => {
          console.error(`Redis error during ${prop}: ${err.message}`);
          return null;
        });
      };
    }
    return value;
  }
});

export { redisClient, safeRedis, isRedisConnected };
