import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('#lib/api/client.ts', () => ({
	fetchCustomers: vi.fn()
}));

import { fetchCustomers } from '#lib/api/client.ts';
import { ApiError } from '#lib/api/errors.ts';
import { CustomersStore } from './customers.state.svelte';
import type { Customer } from '#lib/types/customer.ts';

const CUSTOMERS: Customer[] = [
	{
		id: '1',
		name: 'Juan Pérez',
		email: 'juan@example.com',
		status: 'ACTIVE',
		createdAt: '2024-01-01T00:00:00.000Z'
	},
	{
		id: '2',
		name: 'Ana Gómez',
		email: 'ana@example.com',
		status: 'PENDING',
		createdAt: '2024-01-02T00:00:00.000Z'
	},
	{
		id: '3',
		name: 'Luis Blocked',
		email: 'luis@example.com',
		status: 'BLOCKED',
		createdAt: '2024-01-03T00:00:00.000Z'
	}
];

describe('CustomersStore', () => {
	beforeEach(() => {
		vi.mocked(fetchCustomers).mockReset();
	});

	it('loads data and exposes per-status counts', async () => {
		vi.mocked(fetchCustomers).mockResolvedValue(CUSTOMERS);
		const store = new CustomersStore();
		await store.load();

		expect(store.status).toBe('success');
		expect(store.data).toHaveLength(3);
		expect(store.counts).toEqual({ ALL: 3, ACTIVE: 1, PENDING: 1, BLOCKED: 1 });
	});

	it('search ignores accents: "perez" matches "Pérez"', async () => {
		vi.mocked(fetchCustomers).mockResolvedValue(CUSTOMERS);
		const store = new CustomersStore();
		await store.load();

		store.query = 'perez';
		expect(store.filtered.map((c) => c.name)).toEqual(['Juan Pérez']);
	});

	it('filters by status', async () => {
		vi.mocked(fetchCustomers).mockResolvedValue(CUSTOMERS);
		const store = new CustomersStore();
		await store.load();

		store.filter = 'BLOCKED';
		expect(store.filtered).toHaveLength(1);
		expect(store.filtered[0]?.status).toBe('BLOCKED');
	});

	it('sets a user-facing error message and status code when the fetch fails', async () => {
		vi.mocked(fetchCustomers).mockRejectedValue(new ApiError('No autorizado.', 401));
		const store = new CustomersStore();
		await store.load();

		expect(store.status).toBe('error');
		expect(store.error).toBe('No autorizado.');
		expect(store.errorStatus).toBe(401);
	});

	it('keeps errorStatus as "network"/"timeout" for non-HTTP failures', async () => {
		vi.mocked(fetchCustomers).mockRejectedValue(
			new ApiError('El servidor tardó demasiado en responder.', 'timeout')
		);
		const store = new CustomersStore();
		await store.load();

		expect(store.errorStatus).toBe('timeout');
	});

	it('clears a previous error on a successful retry', async () => {
		vi.mocked(fetchCustomers).mockRejectedValueOnce(new ApiError('No autorizado.', 401));
		const store = new CustomersStore();
		await store.load();
		expect(store.errorStatus).toBe(401);

		vi.mocked(fetchCustomers).mockResolvedValueOnce(CUSTOMERS);
		await store.load();

		expect(store.status).toBe('success');
		expect(store.error).toBeNull();
		expect(store.errorStatus).toBeNull();
	});

	it('clearFilters resets filter and query', async () => {
		vi.mocked(fetchCustomers).mockResolvedValue(CUSTOMERS);
		const store = new CustomersStore();
		await store.load();

		store.filter = 'ACTIVE';
		store.query = 'ana';
		store.clearFilters();

		expect(store.filter).toBe('ALL');
		expect(store.query).toBe('');
		expect(store.hasActiveFilters).toBe(false);
	});

	describe('pagination', () => {
		const MANY: Customer[] = Array.from({ length: 23 }, (_, i) => ({
			id: String(i + 1),
			name: `Customer ${i + 1}`,
			email: `customer${i + 1}@example.com`,
			status: 'ACTIVE',
			createdAt: '2024-01-01T00:00:00.000Z'
		}));

		it('shows 10 per page and computes totalPages', async () => {
			vi.mocked(fetchCustomers).mockResolvedValue(MANY);
			const store = new CustomersStore();
			await store.load();

			expect(store.pageSize).toBe(10);
			expect(store.totalPages).toBe(3);
			expect(store.paged).toHaveLength(10);
			expect(store.paged[0]?.id).toBe('1');
		});

		it('setPage moves to the requested page and clamps to valid bounds', async () => {
			vi.mocked(fetchCustomers).mockResolvedValue(MANY);
			const store = new CustomersStore();
			await store.load();

			store.setPage(3);
			expect(store.page).toBe(3);
			expect(store.paged).toHaveLength(3);
			expect(store.paged[0]?.id).toBe('21');

			store.setPage(99);
			expect(store.page).toBe(3);

			store.setPage(0);
			expect(store.page).toBe(1);
		});

		it('resets to page 1 when the filter or the search query changes', async () => {
			vi.mocked(fetchCustomers).mockResolvedValue(MANY);
			const store = new CustomersStore();
			await store.load();
			store.setPage(2);
			expect(store.page).toBe(2);

			store.filter = 'ACTIVE';
			expect(store.page).toBe(1);

			store.setPage(2);
			store.query = 'customer 1';
			expect(store.page).toBe(1);
		});
	});
});
