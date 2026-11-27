import { API_BASE_URL, API_KEY, PROXY_TIMEOUT_MS } from '$app/env/private';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/**
 * Server-side proxy to the backend: the browser calls this route, which
 * attaches X-API-Key from the server environment. The key never reaches
 * the client bundle or the network tab.
 */
export const GET: RequestHandler = async ({ url, fetch }) => {
	const backendUrl = new URL('/customers', API_BASE_URL);
	const status = url.searchParams.get('status');
	const q = url.searchParams.get('q');
	if (status) backendUrl.searchParams.set('status', status);
	if (q) backendUrl.searchParams.set('q', q);

	let res: Response;
	try {
		res = await fetch(backendUrl, {
			headers: { 'X-API-Key': API_KEY },
			signal: AbortSignal.timeout(PROXY_TIMEOUT_MS)
		});
	} catch (err) {
		if (err instanceof DOMException && err.name === 'TimeoutError') {
			return json(
				{ error: { code: 'TIMEOUT', message: 'Backend timed out', statusCode: 504 } },
				{ status: 504 }
			);
		}
		return json(
			{ error: { code: 'BAD_GATEWAY', message: 'Could not reach backend', statusCode: 502 } },
			{ status: 502 }
		);
	}

	const headers = new Headers();
	const retryAfter = res.headers.get('retry-after');
	if (retryAfter) headers.set('retry-after', retryAfter);
	headers.set('content-type', 'application/json');

	const body = await res.text();
	return new Response(body, { status: res.status, headers });
};
