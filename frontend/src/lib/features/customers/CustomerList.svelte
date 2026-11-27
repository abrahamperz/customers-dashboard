<script lang="ts">
	import CustomerTable from './CustomerTable.svelte';
	import CustomerCard from './CustomerCard.svelte';
	import Skeleton from '#lib/components/ui/Skeleton.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import ErrorState from '#lib/components/ui/ErrorState.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Pagination from '#lib/components/ui/Pagination.svelte';
	import type { Customer } from '#lib/types/customer.ts';
	import type { LoadStatus } from './customers.state.svelte';

	let {
		status,
		error,
		customers,
		totalCount,
		page,
		totalPages,
		pageSize,
		hasActiveFilters,
		onretry,
		onclearfilters,
		onselect,
		onpagechange
	}: {
		status: LoadStatus;
		error: string | null;
		customers: Customer[];
		totalCount: number;
		page: number;
		totalPages: number;
		pageSize: number;
		hasActiveFilters: boolean;
		onretry: () => void;
		onclearfilters: () => void;
		onselect: (c: Customer) => void;
		onpagechange: (page: number) => void;
	} = $props();

	const skeletonRows = [0, 1, 2, 3, 4, 5];
</script>

{#if status === 'loading'}
	<div class="space-y-2" aria-live="polite" aria-busy="true">
		{#each skeletonRows as row (row)}
			<Skeleton class="h-14 w-full" />
		{/each}
	</div>
{:else if status === 'error'}
	<ErrorState message={error ?? 'Ocurrió un error.'} {onretry} />
{:else if totalCount === 0}
	<EmptyState
		title={hasActiveFilters
			? 'No hay clientes que coincidan con tu búsqueda'
			: 'No hay clientes registrados'}
		description={hasActiveFilters
			? 'Prueba con otro término o quita los filtros.'
			: 'Todavía no hay clientes para mostrar.'}
	>
		{#snippet action()}
			{#if hasActiveFilters}
				<Button variant="secondary" onclick={onclearfilters}>Limpiar filtros</Button>
			{/if}
		{/snippet}
	</EmptyState>
{:else}
	<div class="space-y-3">
		<CustomerTable {customers} {onselect} minRows={totalPages > 1 ? pageSize : 0} />
		<CustomerCard {customers} {onselect} />
		{#if totalPages > 1}
			<Pagination {page} {totalPages} onchange={onpagechange} />
		{/if}
	</div>
{/if}
