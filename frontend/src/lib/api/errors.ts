/** Error surfaced to the UI, with a user-facing Spanish message already resolved. */
export class ApiError extends Error {
	constructor(
		message: string,
		public readonly status: number | 'network' | 'timeout',
		public readonly retryAfterSeconds?: number
	) {
		super(message);
		this.name = 'ApiError';
	}
}

export function messageForStatus(status: number, retryAfterSeconds?: number): string {
	switch (status) {
		case 401:
			return 'No autorizado para consultar los clientes.';
		case 404:
			return 'No se encontró el recurso solicitado.';
		case 429:
			return retryAfterSeconds
				? `Demasiadas solicitudes. Intenta de nuevo en ${retryAfterSeconds}s.`
				: 'Demasiadas solicitudes. Intenta de nuevo en unos segundos.';
		default:
			return status >= 500
				? 'El servidor tuvo un problema. Intenta de nuevo.'
				: 'Ocurrió un error al consultar los clientes.';
	}
}
