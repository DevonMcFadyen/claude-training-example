import { Request, Response, NextFunction } from 'express';
import redis from '../config/redis';

async function incrementKey(key: string, ttlSec: number): Promise<number> {
  const pipeline = redis.pipeline();
  pipeline.incr(key);
  pipeline.expire(key, ttlSec);
  const results = await pipeline.exec();
  if (!results || !results[0]) throw new Error('Pipeline returned no results');
  const [err, count] = results[0];
  if (err) throw err;
  return count as number;
}

export function createRateLimiter(maxRequests = 100, windowMs = 60000, keyPrefix = 'ratelimit') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const now = Date.now();
      const windowId = Math.floor(now / windowMs);
      const resetAt = (windowId + 1) * windowMs;
      const resetEpochSec = Math.ceil(resetAt / 1000);
      const ttlSec = Math.max(1, Math.ceil((resetAt - now) / 1000));

      const ip = req.ip || 'unknown';
      const ipKey = `${keyPrefix}:ip:${ip}:${windowId}`;
      const ipCount = await incrementKey(ipKey, ttlSec);

      let userCount = 0;
      if (req.user) {
        const userKey = `${keyPrefix}:user:${req.user.userId}:${windowId}`;
        userCount = await incrementKey(userKey, ttlSec);
      }

      const highestCount = Math.max(ipCount, userCount);
      const remaining = Math.max(0, maxRequests - highestCount);
      const retryAfterSec = Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));

      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', remaining);
      res.setHeader('X-RateLimit-Reset', resetEpochSec);

      if (highestCount > maxRequests) {
        res.status(429).json({
          error: 'Too many requests',
          retryAfter: retryAfterSec,
        });
        return;
      }

      next();
    } catch (err) {
      console.warn('[RateLimiter] Redis error, failing open:', (err as Error).message);
      next();
    }
  };
}
