import { describe, it, expect, vi } from 'vitest';
import { GET } from './+server';

type GetEvent = Parameters<typeof GET>[0];
type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

/** Builds just enough of a RequestEvent for the proxy handler under test. */
function fakeEvent(url: string, fetch: FetchLike): GetEvent {
	return { url: new URL(url), fetch } as unknown as GetEvent;
}

// $app/env/private reads API_KEY/API_BASE_URL once, when the app starts
// (from .env.test here), so these are fixed for the whole file rather
// than per-test via vi.stubEnv — see src/env.ts and .env.test.

describe('GET /api/customers proxy', () => {
	it('forwards the X-API-Key header and query params, and the backend status', async () => {
		const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify([{ id: '1' }])));

		const res = await GET(
			fakeEvent('http://localhost/api/customers?status=ACTIVE&q=perez', fetchMock)
		);

		expect(fetchMock).toHaveBeenCalledOnce();
		const [calledUrl, options] = fetchMock.mock.calls[0] as [URL, RequestInit];
		expect(String(calledUrl)).toContain('status=ACTIVE');
		expect(String(calledUrl)).toContain('q=perez');
		expect((options.headers as Record<string, string>)['X-API-Key']).toBe('test-env-key');
		expect(res.status).toBe(200);
	});

	it('returns 504 when the backend call times out', async () => {
		const fetchMock = vi.fn().mockRejectedValue(new DOMException('aborted', 'TimeoutError'));

		const res = await GET(fakeEvent('http://localhost/api/customers', fetchMock));

		expect(res.status).toBe(504);
	});

	it('returns 502 on a network error', async () => {
		const fetchMock = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'));

		const res = await GET(fakeEvent('http://localhost/api/customers', fetchMock));

		expect(res.status).toBe(502);
	});

	it('propagates the retry-after header on a 429', async () => {
		const fetchMock = vi.fn().mockResolvedValue(
			new Response(JSON.stringify({ error: { code: 'RATE_LIMITED' } }), {
				status: 429,
				headers: { 'retry-after': '12' }
			})
		);

		const res = await GET(fakeEvent('http://localhost/api/customers', fetchMock));

		expect(res.status).toBe(429);
		expect(res.headers.get('retry-after')).toBe('12');
	});
});
