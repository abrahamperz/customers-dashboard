import type { Redis } from 'ioredis';
import type { Pool } from 'pg';
import { withTimeout } from '../../utils/with-timeout.js';
import { normalize } from './normalize.js';
import { CustomersUnavailableError } from './customers.errors.js';
import type { Customer, ListCustomersQuery } from './customers.schema.js';

const CACHE_KEY = 'customers:all';

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  status: Customer['status'];
  created_at: Date;
}

function rowToCustomer(row: CustomerRow): Customer {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    status: row.status,
    createdAt: row.created_at.toISOString(),
  };
}

export class CustomersService {
  constructor(
    private readonly pg: Pool,
    private readonly redis: Redis,
    private readonly redisTimeoutMs: number,
    private readonly postgresTimeoutMs: number,
    private readonly cacheTtlSeconds: number,
  ) {}

  /**
   * Returns the full customers list: Redis cache first, falling back to
   * Postgres (the system of record) on a miss. If Postgres is also down,
   * a cold cache means there is genuinely nothing to serve.
   */
  async getAll(): Promise<Customer[]> {
    try {
      const cached = await withTimeout(this.redis.get(CACHE_KEY), this.redisTimeoutMs);
      if (cached) {
        return JSON.parse(cached) as Customer[];
      }
    } catch {
      // Redis unavailable or slow: fall through to Postgres.
    }

    let customers: Customer[];
    try {
      const result = await withTimeout(
        this.pg.query<CustomerRow>(
          'SELECT id, name, email, status, created_at FROM customers ORDER BY created_at',
        ),
        this.postgresTimeoutMs,
      );
      customers = result.rows.map(rowToCustomer);
    } catch (err) {
      throw new CustomersUnavailableError(
        err instanceof Error ? `Customers data store is unavailable: ${err.message}` : undefined,
      );
    }

    try {
      await withTimeout(
        this.redis.set(CACHE_KEY, JSON.stringify(customers), 'EX', this.cacheTtlSeconds),
        this.redisTimeoutMs,
      );
    } catch {
      // Best-effort cache write; the API still works without it.
    }

    return customers;
  }

  async list(query: ListCustomersQuery): Promise<Customer[]> {
    const all = await this.getAll();
    const byStatus = query.status ? all.filter((c) => c.status === query.status) : all;

    if (!query.q) return byStatus;

    const needle = normalize(query.q);
    return byStatus.filter(
      (c) => normalize(c.name).includes(needle) || normalize(c.email).includes(needle),
    );
  }

  async findById(id: string): Promise<Customer | undefined> {
    const all = await this.getAll();
    return all.find((c) => c.id === id);
  }
}
