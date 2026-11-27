import { describe, it, expect, afterEach } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildTestApp, authHeader, createFailingPgPool } from './helpers.js';

describe('error handling', () => {
  let app: FastifyInstance;

  afterEach(async () => {
    await app?.close();
  });

  it('returns a consistent error shape for 404s', async () => {
    app = await buildTestApp();
    const res = await app.inject({ method: 'GET', url: '/unknown-route' });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({
      error: { code: 'NOT_FOUND', message: 'Route not found', statusCode: 404 },
    });
  });

  it('still serves data when redis is down (falls back to postgres)', async () => {
    app = await buildTestApp();
    // Simulate an unreachable redis: every call rejects.
    app.redis.get = async () => {
      throw new Error('connection refused');
    };
    app.redis.set = async () => {
      throw new Error('connection refused');
    };

    const res = await app.inject({ method: 'GET', url: '/customers', headers: authHeader() });
    expect(res.statusCode).toBe(200);
    expect(res.json().data.length).toBeGreaterThan(0);
  });

  it('returns 503 when postgres is down and the cache is cold', async () => {
    app = await buildTestApp({}, createFailingPgPool);

    const res = await app.inject({ method: 'GET', url: '/customers', headers: authHeader() });
    expect(res.statusCode).toBe(503);
    expect(res.json()).toMatchObject({
      error: { code: 'SERVICE_UNAVAILABLE', statusCode: 503 },
    });
  });

  it('serves from a warm cache even when postgres is down', async () => {
    app = await buildTestApp();
    // warm the cache first
    const first = await app.inject({ method: 'GET', url: '/customers', headers: authHeader() });
    expect(first.statusCode).toBe(200);

    // now Postgres goes down; the cached copy should still answer
    app.pg.query = async () => {
      throw new Error('connection refused');
    };

    const second = await app.inject({ method: 'GET', url: '/customers', headers: authHeader() });
    expect(second.statusCode).toBe(200);
    expect(second.json()).toEqual(first.json());
  });
});
