<script lang="ts">
	import CustomerTable from './CustomerTable.svelte';
	import CustomerCard from './CustomerCard.svelte';
	import Skeleton from '#lib/components/ui/Skeleton.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import ErrorState from '#lib/components/ui/ErrorState.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import type { Customer } from '#lib/types/customer.ts';
	import type { LoadStatus } from './customers.state.svelte';

	let {
		status,
		error,
		customers,
		hasActiveFilters,
		onretry,
		onclearfilters,
		onselect
	}: {
		status: LoadStatus;
		error: string | null;
		customers: Customer[];
		hasActiveFilters: boolean;
		onretry: () => void;
		onclearfilters: () => void;
		onselect: (c: Customer) => void;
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
{:else if customers.length === 0}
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
	<CustomerTable {customers} {onselect} />
	<CustomerCard {customers} {onselect} />
{/if}
