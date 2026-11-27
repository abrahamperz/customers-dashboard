import { describe, it, expect, afterEach } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildTestApp, authHeader } from './helpers.js';

describe('API key auth', () => {
  let app: FastifyInstance;

  afterEach(async () => {
    await app?.close();
  });

  it('rejects requests with no X-API-Key header', async () => {
    app = await buildTestApp();
    const res = await app.inject({ method: 'GET', url: '/customers' });
    expect(res.statusCode).toBe(401);
    expect(res.json().error.code).toBe('UNAUTHORIZED');
  });

  it('rejects requests with an incorrect key', async () => {
    app = await buildTestApp();
    const res = await app.inject({
      method: 'GET',
      url: '/customers',
      headers: authHeader('wrong-key'),
    });
    expect(res.statusCode).toBe(401);
  });

  it('accepts requests with the correct key', async () => {
    app = await buildTestApp();
    const res = await app.inject({ method: 'GET', url: '/customers', headers: authHeader() });
    expect(res.statusCode).toBe(200);
  });
});
