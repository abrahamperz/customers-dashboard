import type { FastifyInstance } from 'fastify';

export default async function healthRoutes(fastify: FastifyInstance) {
  fastify.get(
    '/health',
    {
      schema: {
        tags: ['health'],
        summary: 'Health check',
        response: {
          200: {
            type: 'object',
            properties: {
              status: { type: 'string' },
              redis: { type: 'string', enum: ['up', 'down'] },
              postgres: { type: 'string', enum: ['up', 'down'] },
            },
          },
        },
      },
    },
    async () => {
      let redisStatus: 'up' | 'down' = 'down';
      try {
        await fastify.redis.ping();
        redisStatus = 'up';
      } catch {
        redisStatus = 'down';
      }

      let postgresStatus: 'up' | 'down' = 'down';
      try {
        await fastify.pg.query('SELECT 1');
        postgresStatus = 'up';
      } catch {
        postgresStatus = 'down';
      }

      return { status: 'ok', redis: redisStatus, postgres: postgresStatus };
    },
  );
}
