import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import RedisMock from 'ioredis-mock';
import { newDb } from 'pg-mem';
import type { Redis } from 'ioredis';
import type { Pool } from 'pg';
import { buildApp } from '../src/app.js';
import type { Env } from '../src/config.js';

export const TEST_API_KEY = 'test-api-key';
export const TEST_API_KEY_HASH = createHash('sha256').update(TEST_API_KEY).digest('hex');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INIT_SQL_PATH = path.resolve(__dirname, '../../postgres/init.sql');
const INIT_SQL = readFileSync(INIT_SQL_PATH, 'utf8');

/**
 * A pg-mem database seeded from the *same* postgres/init.sql the real
 * container runs, so the schema and the 25 customers never drift from
 * what the real database would have.
 */
export function createPgPool(): Pool {
  const db = newDb();
  db.public.none(INIT_SQL);
  const { Pool: MockPool } = db.adapters.createPg();
  return new MockPool() as unknown as Pool;
}

/** A Pool whose every query rejects, to simulate Postgres being unreachable. */
export function createFailingPgPool(): Pool {
  return {
    query: async () => {
      throw new Error('connection refused');
    },
    on: () => undefined,
    end: async () => undefined,
  } as unknown as Pool;
}

export function testEnv(overrides: Partial<Env> = {}): Env {
  return {
    PORT: 0,
    HOST: '127.0.0.1',
    NODE_ENV: 'test',
    CORS_ORIGIN: 'http://localhost:5173',
    REDIS_URL: 'redis://localhost:6379',
    DATABASE_URL: 'postgres://localhost:5432/customers',
    API_KEY_HASH: TEST_API_KEY_HASH,
    REQUEST_TIMEOUT_MS: 5000,
    REDIS_TIMEOUT_MS: 2000,
    POSTGRES_TIMEOUT_MS: 2000,
    CACHE_TTL_SECONDS: 60,
    RATE_LIMIT_MAX: 100,
    RATE_LIMIT_WINDOW_MS: 60_000,
    ...overrides,
  };
}

export async function buildTestApp(
  overrides: Partial<Env> = {},
  pgPoolFactory: () => Pool = createPgPool,
) {
  const env = testEnv(overrides);
  return buildApp({
    env,
    redisFactory: () => new RedisMock() as unknown as Redis,
    pgPoolFactory,
  });
}

export function authHeader(key: string = TEST_API_KEY) {
  return { 'x-api-key': key };
}
