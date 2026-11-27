import fp from 'fastify-plugin';
import { Redis } from 'ioredis';
import type { FastifyInstance } from 'fastify';

declare module 'fastify' {
  interface FastifyInstance {
    redis: Redis;
  }
}

export interface RedisPluginOptions {
  url: string;
  redisFactory?: () => Redis;
}

/**
 * Registers a shared ioredis client. `redisFactory` exists purely so tests
 * can inject ioredis-mock instead of needing a real Redis server.
 */
export default fp<RedisPluginOptions>(async (fastify: FastifyInstance, opts) => {
  const redis = opts.redisFactory
    ? opts.redisFactory()
    : new Redis(opts.url, { lazyConnect: false });

  redis.on('error', (err) => {
    fastify.log.warn({ err }, 'redis connection error (degrading to in-memory data)');
  });

  fastify.decorate('redis', redis);

  fastify.addHook('onClose', async () => {
    await redis.quit().catch(() => undefined);
  });
});
