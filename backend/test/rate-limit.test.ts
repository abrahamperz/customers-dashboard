import { describe, it, expect, afterEach } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildTestApp, authHeader } from './helpers.js';

describe('rate limiting', () => {
  let app: FastifyInstance;

  afterEach(async () => {
    await app?.close();
  });

  it('returns 429 with Retry-After once the limit is exceeded', async () => {
    app = await buildTestApp({ RATE_LIMIT_MAX: 3, RATE_LIMIT_WINDOW_MS: 60_000 });

    for (let i = 0; i < 3; i++) {
      const res = await app.inject({ method: 'GET', url: '/customers', headers: authHeader() });
      expect(res.statusCode).toBe(200);
    }

    const blocked = await app.inject({
      method: 'GET',
      url: '/customers',
      headers: authHeader(),
    });
    expect(blocked.statusCode).toBe(429);
    expect(blocked.headers['retry-after']).toBeDefined();
  });
});
