import { describe, it, expect, afterEach } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildTestApp, authHeader } from './helpers.js';

describe('GET /customers', () => {
  let app: FastifyInstance;

  afterEach(async () => {
    await app?.close();
  });

  it('returns the full list shaped correctly, with a message', async () => {
    app = await buildTestApp();
    const res = await app.inject({ method: 'GET', url: '/customers', headers: authHeader() });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.message).toBe('Customers retrieved successfully');
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data[0]).toMatchObject({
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
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data.every((c: { status: string }) => c.status === 'BLOCKED')).toBe(true);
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
    expect(body.data.some((c: { name: string }) => c.name.includes('Pérez'))).toBe(true);
  });

  it('returns "No customers found" (still 200) when a filter matches nothing', async () => {
    app = await buildTestApp();
    const res = await app.inject({
      method: 'GET',
      url: '/customers?q=this-matches-no-one',
      headers: authHeader(),
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.message).toBe('No customers found');
    expect(body.data).toEqual([]);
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
