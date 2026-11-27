import fp from 'fastify-plugin';
import type { FastifyInstance, FastifyError } from 'fastify';

/**
 * Single error formatter: `{ error: { code, message, statusCode } }` for
 * every failure, and never leaks stack traces to the client.
 */
export default fp(async (fastify: FastifyInstance) => {
  fastify.setErrorHandler((error: FastifyError, request, reply) => {
    const statusCode = error.statusCode ?? 500;

    if (statusCode >= 500) {
      request.log.error({ err: error }, 'unhandled error');
    }

    const code = error.code ?? (statusCode === 429 ? 'RATE_LIMITED' : 'INTERNAL_ERROR');
    const message = statusCode >= 500 ? 'Internal server error' : error.message || 'Request error';

    reply.code(statusCode).send({ error: { code, message, statusCode } });
  });

  fastify.setNotFoundHandler((request, reply) => {
    reply.code(404).send({
      error: { code: 'NOT_FOUND', message: 'Route not found', statusCode: 404 },
    });
  });
});
