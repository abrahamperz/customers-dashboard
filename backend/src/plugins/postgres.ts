import fp from 'fastify-plugin';
import { Pool } from 'pg';
import type { FastifyInstance } from 'fastify';

declare module 'fastify' {
  interface FastifyInstance {
    pg: Pool;
  }
}

export interface PostgresPluginOptions {
  connectionString: string;
  /** Injects a pg-mem backed Pool in tests instead of a real Postgres connection. */
  poolFactory?: () => Pool;
}

export default fp<PostgresPluginOptions>(async (fastify: FastifyInstance, opts) => {
  const pool = opts.poolFactory
    ? opts.poolFactory()
    : new Pool({ connectionString: opts.connectionString });

  pool.on('error', (err) => {
    fastify.log.warn({ err }, 'postgres pool error');
  });

  fastify.decorate('pg', pool);

  fastify.addHook('onClose', async () => {
    await pool.end().catch(() => undefined);
  });
});
