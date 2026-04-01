import express from 'express';
import request from 'supertest';
import { RedisMock } from '../helpers/redisMock';

const redisMock = new RedisMock();

jest.mock('../../src/config/redis', () => ({
  __esModule: true,
  default: redisMock,
}));

import { createRateLimiter } from '../../src/middleware/rateLimiter';

function createTestApp(maxRequests: number = 5, windowMs: number = 60000) {
  const app = express();
  const limiter = createRateLimiter(maxRequests, windowMs);
  app.get('/test', limiter, (_req, res) => {
    res.json({ data: 'ok' });
  });
  return app;
}

function createAuthTestApp(maxRequests: number = 5) {
  const app = express();
  // Simulate authenticate middleware setting req.user
  app.use((req, _res, next) => {
    req.user = { userId: 'user-123', email: 'test@test.com', role: 'customer' };
    next();
  });
  const limiter = createRateLimiter(maxRequests, 60000);
  app.get('/test', limiter, (_req, res) => {
    res.json({ data: 'ok' });
  });
  return app;
}

beforeEach(async () => {
  await redisMock.flushall();
});

describe('Rate Limiter', () => {
  it('allows requests under the limit', async () => {
    const app = createTestApp(5);
    for (let i = 0; i < 5; i++) {
      const res = await request(app).get('/test');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ data: 'ok' });
    }
  });

  it('returns 429 when limit is exceeded', async () => {
    const app = createTestApp(3);
    for (let i = 0; i < 3; i++) {
      await request(app).get('/test');
    }
    const res = await request(app).get('/test');
    expect(res.status).toBe(429);
    expect(res.body.error).toBe('Too many requests');
    expect(res.body.retryAfter).toBeGreaterThan(0);
  });

  it('sets rate limit headers on every response', async () => {
    const app = createTestApp(10);
    const res = await request(app).get('/test');
    expect(res.headers['x-ratelimit-limit']).toBe('10');
    expect(res.headers['x-ratelimit-remaining']).toBeDefined();
    expect(res.headers['x-ratelimit-reset']).toBeDefined();
  });

  it('decrements remaining count correctly', async () => {
    const app = createTestApp(5);

    const res1 = await request(app).get('/test');
    expect(res1.headers['x-ratelimit-remaining']).toBe('4');

    const res2 = await request(app).get('/test');
    expect(res2.headers['x-ratelimit-remaining']).toBe('3');

    const res3 = await request(app).get('/test');
    expect(res3.headers['x-ratelimit-remaining']).toBe('2');
  });

  it('includes headers on 429 responses', async () => {
    const app = createTestApp(1);
    await request(app).get('/test');

    const res = await request(app).get('/test');
    expect(res.status).toBe(429);
    expect(res.headers['x-ratelimit-limit']).toBe('1');
    expect(res.headers['x-ratelimit-remaining']).toBe('0');
  });

  it('tracks user key when req.user is present', async () => {
    const app = createAuthTestApp(3);
    for (let i = 0; i < 3; i++) {
      await request(app).get('/test');
    }
    const res = await request(app).get('/test');
    expect(res.status).toBe(429);
  });

  it('supports route-level override with custom maxRequests', async () => {
    const app = createTestApp(2);

    const res1 = await request(app).get('/test');
    expect(res1.status).toBe(200);

    const res2 = await request(app).get('/test');
    expect(res2.status).toBe(200);

    const res3 = await request(app).get('/test');
    expect(res3.status).toBe(429);
  });

  it('supports custom keyPrefix', async () => {
    const app = express();
    const limiter = createRateLimiter(2, 60000, 'custom');
    app.get('/test', limiter, (_req, res) => {
      res.json({ data: 'ok' });
    });

    const res1 = await request(app).get('/test');
    expect(res1.status).toBe(200);

    const res2 = await request(app).get('/test');
    expect(res2.status).toBe(200);

    const res3 = await request(app).get('/test');
    expect(res3.status).toBe(429);
  });

  it('fails open when Redis throws an error', async () => {
    const app = express();

    const limiter = createRateLimiter(5, 60000);
    app.get('/test', limiter, (_req, res) => {
      res.json({ data: 'ok' });
    });

    // Break the pipeline to simulate Redis failure
    const originalPipeline = redisMock.pipeline.bind(redisMock);
    redisMock.pipeline = () => {
      throw new Error('Redis connection refused');
    };

    const res = await request(app).get('/test');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: 'ok' });

    // Restore
    redisMock.pipeline = originalPipeline;
  });
});
