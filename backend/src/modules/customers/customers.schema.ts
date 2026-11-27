import { z } from 'zod';

export const CUSTOMER_STATUSES = ['ACTIVE', 'PENDING', 'BLOCKED'] as const;

export const customerSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  status: z.enum(CUSTOMER_STATUSES),
  createdAt: z.string().datetime(),
});

export type Customer = z.infer<typeof customerSchema>;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

export const listCustomersQuerySchema = z.object({
  status: z.enum(CUSTOMER_STATUSES).optional(),
  q: z.string().trim().max(200).optional(),
});

export type ListCustomersQuery = z.infer<typeof listCustomersQuerySchema>;

// JSON Schemas for Fastify route validation + Swagger generation.
export const customerJsonSchema = {
  type: 'object',
  required: ['id', 'name', 'email', 'status', 'createdAt'],
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    email: { type: 'string', format: 'email' },
    status: { type: 'string', enum: CUSTOMER_STATUSES },
    createdAt: { type: 'string', format: 'date-time' },
  },
} as const;

export const errorJsonSchema = {
  type: 'object',
  required: ['error'],
  properties: {
    error: {
      type: 'object',
      required: ['code', 'message', 'statusCode'],
      properties: {
        code: { type: 'string' },
        message: { type: 'string' },
        statusCode: { type: 'number' },
      },
    },
  },
} as const;

export const listCustomersQueryJsonSchema = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: CUSTOMER_STATUSES },
    q: { type: 'string', maxLength: 200 },
  },
} as const;

export const customersListResponseJsonSchema = {
  type: 'object',
  required: ['message', 'data'],
  properties: {
    message: { type: 'string' },
    data: { type: 'array', items: customerJsonSchema },
  },
} as const;
