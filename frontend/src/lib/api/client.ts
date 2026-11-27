import type { Customer, CustomerStatus } from '#lib/types/customer.ts';
import { ApiError, messageForStatus } from './errors';

const CLIENT_TIMEOUT_MS = 8000;

export interface FetchCustomersParams {
	status?: CustomerStatus;
	q?: string;
}

/**
 * Calls our own SvelteKit proxy (`/api/customers`), never the backend
 * directly: the API key only ever lives on the server side of that proxy.
 */
export async function fetchCustomers(params: FetchCustomersParams = {}): Promise<Customer[]> {
	const search = new URLSearchParams();
	if (params.status) search.set('status', params.status);
	if (params.q) search.set('q', params.q);

	let res: Response;
	try {
		res = await fetch(`/api/customers?${search.toString()}`, {
			signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS)
		});
	} catch (err) {
		if (err instanceof DOMException && err.name === 'TimeoutError') {
			throw new ApiError('El servidor tardó demasiado en responder.', 'timeout');
		}
		throw new ApiError('No se pudo conectar con el servidor.', 'network');
	}

	if (!res.ok) {
		const retryAfter = res.headers.get('retry-after');
		throw new ApiError(
			messageForStatus(res.status, retryAfter ? Number(retryAfter) : undefined),
			res.status,
			retryAfter ? Number(retryAfter) : undefined
		);
	}

	const body = (await res.json()) as { message: string; data: Customer[] };
	return body.data;
}
