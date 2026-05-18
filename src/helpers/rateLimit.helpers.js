// helpers/rateLimit.js
import { redisClient } from "../config/redis.js"

export default async function checkAndIncrementLimit(key, limit, ttlSeconds) {
    const script = `
        local current = redis.call("GET", KEYS[1])
        if current and tonumber(current) >= tonumber(ARGV[1]) then
        return -1
        end
        local newCount = redis.call("INCR", KEYS[1])
        if newCount == 1 then
        redis.call("EXPIRE", KEYS[1], tonumber(ARGV[2]))
        end
        return newCount
    `
    return await redisClient.eval(script, 1, key, String(limit), String(ttlSeconds))
}
