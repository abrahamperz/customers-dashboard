import { fetchCustomers } from '#lib/api/client.ts';
import { ApiError } from '#lib/api/errors.ts';
import { normalize } from '#lib/utils/normalize.ts';
import type { Customer, CustomerStatus } from '#lib/types/customer.ts';

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error';
export type StatusFilterValue = 'ALL' | CustomerStatus;

/**
 * Reactive store (Svelte 5 runes) for the customers feature: owns the fetch
 * lifecycle plus the derived search/filter results and their counts, so
 * every component that renders the list reads the same source of truth.
 */
export class CustomersStore {
	data = $state<Customer[]>([]);
	status = $state<LoadStatus>('idle');
	error = $state<string | null>(null);
	filter = $state<StatusFilterValue>('ALL');
	query = $state('');

	searched = $derived.by(() => {
		const needle = normalize(this.query);
		if (!needle) return this.data;
		return this.data.filter(
			(c) => normalize(c.name).includes(needle) || normalize(c.email).includes(needle)
		);
	});

	filtered = $derived.by(() => {
		if (this.filter === 'ALL') return this.searched;
		return this.searched.filter((c) => c.status === this.filter);
	});

	counts = $derived.by(() => ({
		ALL: this.searched.length,
		ACTIVE: this.searched.filter((c) => c.status === 'ACTIVE').length,
		PENDING: this.searched.filter((c) => c.status === 'PENDING').length,
		BLOCKED: this.searched.filter((c) => c.status === 'BLOCKED').length
	}));

	hasActiveFilters = $derived(this.filter !== 'ALL' || this.query.trim().length > 0);

	async load() {
		this.status = 'loading';
		this.error = null;
		try {
			this.data = await fetchCustomers();
			this.status = 'success';
		} catch (err: unknown) {
			this.status = 'error';
			this.error = err instanceof ApiError ? err.message : 'Ocurrió un error inesperado.';
		}
	}

	clearFilters() {
		this.filter = 'ALL';
		this.query = '';
	}
}
