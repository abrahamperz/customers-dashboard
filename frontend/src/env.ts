import { defineEnvVars } from '@sveltejs/kit/env';

/**
 * Server-only, runtime-read env vars (public: false, static: false are the
 * defaults) consumed by the `/api/customers` proxy. Never exposed to the
 * client bundle, and never inlined at build time since these come from
 * docker-compose / the container's environment.
 */
export const variables = defineEnvVars({
	API_BASE_URL: {
		description: 'Base URL of the backend API, reachable from the SvelteKit server only.',
		schema: (value?: string) => value ?? 'http://backend:3000'
	},
	API_KEY: {
		description: 'Plaintext API key forwarded to the backend as X-API-Key.'
	},
	PROXY_TIMEOUT_MS: {
		description: 'Timeout (ms) for the server-side call to the backend.',
		schema: (value?: string) => (value === undefined ? 5000 : Number(value))
	}
});
