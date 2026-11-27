import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default('0.0.0.0'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  DATABASE_URL: z.string().default('postgres://customers:customers@localhost:5432/customers'),
  API_KEY_HASH: z
    .string()
    .regex(/^[a-f0-9]{64}$/i, 'API_KEY_HASH must be a sha256 hex digest (64 hex chars)'),
  REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(5000),
  REDIS_TIMEOUT_MS: z.coerce.number().int().positive().default(2000),
  POSTGRES_TIMEOUT_MS: z.coerce.number().int().positive().default(2000),
  CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(60),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
  }
  return parsed.data;
}
