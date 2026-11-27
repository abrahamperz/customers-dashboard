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
	/** HTTP status code from the failed request (or 'network'/'timeout' when there wasn't one). */
	errorStatus = $state<number | 'network' | 'timeout' | null>(null);
	#filter = $state<StatusFilterValue>('ALL');
	#query = $state('');
	page = $state(1);
	readonly pageSize = 10;

	get filter(): StatusFilterValue {
		return this.#filter;
	}

	/** Changing the filter always jumps back to page 1. */
	set filter(value: StatusFilterValue) {
		this.#filter = value;
		this.page = 1;
	}

	get query(): string {
		return this.#query;
	}

	/** Changing the search query always jumps back to page 1. */
	set query(value: string) {
		this.#query = value;
		this.page = 1;
	}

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

	totalPages = $derived.by(() => Math.max(1, Math.ceil(this.filtered.length / this.pageSize)));

	paged = $derived.by(() => {
		const start = (this.page - 1) * this.pageSize;
		return this.filtered.slice(start, start + this.pageSize);
	});

	setPage(page: number) {
		this.page = Math.min(Math.max(1, page), this.totalPages);
	}

	async load() {
		this.status = 'loading';
		this.error = null;
		this.errorStatus = null;
		try {
			this.data = await fetchCustomers();
			this.status = 'success';
		} catch (err: unknown) {
			this.status = 'error';
			if (err instanceof ApiError) {
				this.error = err.message;
				this.errorStatus = err.status;
			} else {
				this.error = 'Ocurrió un error inesperado.';
				this.errorStatus = null;
			}
		}
	}

	clearFilters() {
		this.filter = 'ALL';
		this.query = '';
	}
}
