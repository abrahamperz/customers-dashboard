/** Thrown when neither Postgres nor the Redis cache can serve the customers list. */
export class CustomersUnavailableError extends Error {
  statusCode = 503;
  code = 'SERVICE_UNAVAILABLE';

  constructor(message = 'Customers data store is unavailable') {
    super(message);
    this.name = 'CustomersUnavailableError';
  }
}
