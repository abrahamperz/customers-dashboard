import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import type { Redis } from 'ioredis';
import type { Pool } from 'pg';
import type { Env } from './config.js';
import redisPlugin from './plugins/redis.js';
import postgresPlugin from './plugins/postgres.js';
import authPlugin from './plugins/auth.js';
import swaggerPlugin from './plugins/swagger.js';
import errorsPlugin from './plugins/errors.js';
import customersRoutes from './modules/customers/customers.routes.js';
import healthRoutes from './modules/health/health.routes.js';
import { CustomersService } from './modules/customers/customers.service.js';

export interface BuildAppOptions {
  env: Env;
  /** Injects ioredis-mock in tests instead of connecting to a real Redis. */
  redisFactory?: () => Redis;
  /** Injects a pg-mem backed Pool in tests instead of connecting to a real Postgres. */
  pgPoolFactory?: () => Pool;
}

/**
 * Builds a fully-wired Fastify instance without calling `listen()`, so
 * tests can exercise routes via `app.inject()`.
 */
export async function buildApp(opts: BuildAppOptions): Promise<FastifyInstance> {
  const { env, redisFactory, pgPoolFactory } = opts;

  const app = Fastify({
    logger: env.NODE_ENV !== 'test',
    connectionTimeout: env.REQUEST_TIMEOUT_MS,
    requestTimeout: env.REQUEST_TIMEOUT_MS,
  });

  await app.register(errorsPlugin);
  await app.register(helmet);
  await app.register(cors, { origin: env.CORS_ORIGIN });
  await app.register(redisPlugin, { url: env.REDIS_URL, redisFactory });
  await app.register(postgresPlugin, {
    connectionString: env.DATABASE_URL,
    poolFactory: pgPoolFactory,
  });
  await app.register(authPlugin, { apiKeyHash: env.API_KEY_HASH });
  await app.register(swaggerPlugin);

  await app.register(rateLimit, {
    max: env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_WINDOW_MS,
    redis: app.redis,
    keyGenerator: (request) => request.ip,
  });

  const service = new CustomersService(
    app.pg,
    app.redis,
    env.REDIS_TIMEOUT_MS,
    env.POSTGRES_TIMEOUT_MS,
    env.CACHE_TTL_SECONDS,
  );

  await app.register(healthRoutes);
  await app.register(customersRoutes, { service });

  return app;
}
