/**
 * Normalizes text for accent/case-insensitive search: "perez" must match
 * "Pérez". Must stay in sync with backend/src/modules/customers/normalize.ts.
 */
export function normalize(value: string): string {
	return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
