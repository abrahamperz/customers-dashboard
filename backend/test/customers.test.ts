import { describe, it, expect, afterEach } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildTestApp, authHeader } from './helpers.js';

describe('GET /customers', () => {
  let app: FastifyInstance;

  afterEach(async () => {
    await app?.close();
  });

  it('returns the full list shaped correctly', async () => {
    app = await buildTestApp();
    const res = await app.inject({ method: 'GET', url: '/customers', headers: authHeader() });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    expect(body[0]).toMatchObject({
      id: expect.any(String),
      name: expect.any(String),
      email: expect.any(String),
      status: expect.stringMatching(/^(ACTIVE|PENDING|BLOCKED)$/),
      createdAt: expect.any(String),
    });
  });

  it('filters by status', async () => {
    app = await buildTestApp();
    const res = await app.inject({
      method: 'GET',
      url: '/customers?status=BLOCKED',
      headers: authHeader(),
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.length).toBeGreaterThan(0);
    expect(body.every((c: { status: string }) => c.status === 'BLOCKED')).toBe(true);
  });

  it('search ignores accents: "perez" matches "Pérez"', async () => {
    app = await buildTestApp();
    const res = await app.inject({
      method: 'GET',
      url: '/customers?q=perez',
      headers: authHeader(),
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.some((c: { name: string }) => c.name.includes('Pérez'))).toBe(true);
  });

  it('serves the second call from the redis cache', async () => {
    app = await buildTestApp();
    const first = await app.inject({ method: 'GET', url: '/customers', headers: authHeader() });
    const cached = await app.redis.get('customers:all');
    expect(cached).not.toBeNull();

    const second = await app.inject({ method: 'GET', url: '/customers', headers: authHeader() });
    expect(second.statusCode).toBe(200);
    expect(second.json()).toEqual(first.json());
  });
});

describe('GET /customers/:id', () => {
  let app: FastifyInstance;

  afterEach(async () => {
    await app?.close();
  });

  it('returns a single customer', async () => {
    app = await buildTestApp();
    const res = await app.inject({ method: 'GET', url: '/customers/1', headers: authHeader() });
    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe('1');
  });

  it('returns 404 for an unknown id', async () => {
    app = await buildTestApp();
    const res = await app.inject({
      method: 'GET',
      url: '/customers/does-not-exist',
      headers: authHeader(),
    });
    expect(res.statusCode).toBe(404);
    expect(res.json().error.code).toBe('NOT_FOUND');
  });
});
