/** Formats an ISO date string as a short, locale-aware registration date. */
export function formatDate(isoDate: string): string {
	try {
		return new Intl.DateTimeFormat('es-ES', {
			year: 'numeric',
			month: 'short',
			day: '2-digit'
		}).format(new Date(isoDate));
	} catch {
		return isoDate;
	}
}
