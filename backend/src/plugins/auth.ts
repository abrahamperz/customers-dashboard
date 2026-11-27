import { createHash, timingSafeEqual } from 'node:crypto';
import fp from 'fastify-plugin';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

export interface AuthPluginOptions {
  apiKeyHash: string;
}

function sha256Hex(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

/**
 * Validates the `X-API-Key` header against a pre-computed sha256 hash.
 * The plaintext key is never stored server-side, only its digest, and the
 * comparison uses timingSafeEqual to avoid leaking the match via timing.
 */
export default fp<AuthPluginOptions>(async (fastify: FastifyInstance, opts) => {
  const expectedHashBuffer = Buffer.from(opts.apiKeyHash.toLowerCase(), 'hex');

  async function verifyApiKey(request: FastifyRequest, reply: FastifyReply) {
    const header = request.headers['x-api-key'];
    const provided = Array.isArray(header) ? header[0] : header;

    if (!provided) {
      return reply.code(401).send({
        error: { code: 'UNAUTHORIZED', message: 'Missing X-API-Key header', statusCode: 401 },
      });
    }

    const providedHashBuffer = Buffer.from(sha256Hex(provided), 'hex');
    const matches =
      providedHashBuffer.length === expectedHashBuffer.length &&
      timingSafeEqual(providedHashBuffer, expectedHashBuffer);

    if (!matches) {
      return reply.code(401).send({
        error: { code: 'UNAUTHORIZED', message: 'Invalid API key', statusCode: 401 },
      });
    }
  }

  fastify.decorate('verifyApiKey', verifyApiKey);
});

declare module 'fastify' {
  interface FastifyInstance {
    verifyApiKey: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}
