import type { FastifyInstance } from 'fastify';
import {
  customerJsonSchema,
  customersListResponseJsonSchema,
  errorJsonSchema,
  listCustomersQueryJsonSchema,
  listCustomersQuerySchema,
} from './customers.schema.js';
import { CustomersService } from './customers.service.js';

export interface CustomersRoutesOptions {
  service: CustomersService;
}

export default async function customersRoutes(
  fastify: FastifyInstance,
  opts: CustomersRoutesOptions,
) {
  const { service } = opts;

  fastify.get(
    '/customers',
    {
      preHandler: fastify.verifyApiKey,
      schema: {
        tags: ['customers'],
        summary: 'List customers',
        querystring: listCustomersQueryJsonSchema,
        response: {
          200: customersListResponseJsonSchema,
          401: errorJsonSchema,
          429: errorJsonSchema,
          503: errorJsonSchema,
        },
      },
    },
    async (request) => {
      const query = listCustomersQuerySchema.parse(request.query);
      const data = await service.list(query);
      return {
        message: data.length === 0 ? 'No customers found' : 'Customers retrieved successfully',
        data,
      };
    },
  );

  fastify.get(
    '/customers/:id',
    {
      preHandler: fastify.verifyApiKey,
      schema: {
        tags: ['customers'],
        summary: 'Get a customer by id',
        params: {
          type: 'object',
          required: ['id'],
          properties: { id: { type: 'string' } },
        },
        response: {
          200: customerJsonSchema,
          401: errorJsonSchema,
          404: errorJsonSchema,
          503: errorJsonSchema,
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const customer = await service.findById(id);
      if (!customer) {
        return reply.code(404).send({
          error: { code: 'NOT_FOUND', message: `Customer ${id} not found`, statusCode: 404 },
        });
      }
      return customer;
    },
  );
}
