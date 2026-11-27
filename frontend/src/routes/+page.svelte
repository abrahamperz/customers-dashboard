<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import SearchInput from '#lib/components/ui/SearchInput.svelte';
	import StatusFilter from '#lib/features/customers/StatusFilter.svelte';
	import CustomerList from '#lib/features/customers/CustomerList.svelte';
	import CustomerDetailModal from '#lib/features/customers/CustomerDetailModal.svelte';
	import {
		CustomersStore,
		type StatusFilterValue
	} from '#lib/features/customers/customers.state.svelte.ts';
	import type { Customer } from '#lib/types/customer.ts';

	const store = new CustomersStore();
	let selected = $state<Customer | null>(null);

	// Seed filter/search from the URL so a shared link reproduces the same view.
	const initialStatus = page.url.searchParams.get('status');
	if (initialStatus === 'ACTIVE' || initialStatus === 'PENDING' || initialStatus === 'BLOCKED') {
		store.filter = initialStatus;
	}
	const initialQuery = page.url.searchParams.get('q');
	if (initialQuery) store.query = initialQuery;

	onMount(() => {
		void store.load();
	});

	// Keeps ?status=&q= in the address bar in sync with the store.
	$effect(() => {
		const params = new SvelteURLSearchParams();
		if (store.filter !== 'ALL') params.set('status', store.filter);
		if (store.query.trim()) params.set('q', store.query.trim());
		const qs = params.toString();
		void goto(resolve(qs ? `/?${qs}` : '/'), { replace: true, reset: false });
	});
</script>

<svelte:head>
	<title>Clientes · Dashboard</title>
</svelte:head>

<main class="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
	<header class="mb-6">
		<h1 class="text-2xl font-semibold text-slate-900 dark:text-slate-100">Clientes</h1>
		<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
			Consulta, filtra y busca entre los clientes registrados.
		</p>
	</header>

	<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div class="sm:max-w-sm sm:flex-1">
			<SearchInput bind:value={store.query} />
		</div>
		<StatusFilter
			value={store.filter}
			counts={store.counts}
			onchange={(next: StatusFilterValue) => (store.filter = next)}
		/>
	</div>

	<CustomerList
		status={store.status}
		error={store.error}
		customers={store.paged}
		totalCount={store.filtered.length}
		page={store.page}
		totalPages={store.totalPages}
		pageSize={store.pageSize}
		hasActiveFilters={store.hasActiveFilters}
		onretry={() => store.load()}
		onclearfilters={() => store.clearFilters()}
		onselect={(customer: Customer) => (selected = customer)}
		onpagechange={(p: number) => store.setPage(p)}
	/>
</main>

{#if selected}
	<CustomerDetailModal customer={selected} onclose={() => (selected = null)} />
{/if}
