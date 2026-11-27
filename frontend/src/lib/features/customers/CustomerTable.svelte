<script lang="ts">
	import StatusBadge from './StatusBadge.svelte';
	import { formatDate } from '#lib/utils/format-date.ts';
	import { initials } from '#lib/utils/initials.ts';
	import type { Customer } from '#lib/types/customer.ts';

	let {
		customers,
		onselect,
		minRows = 0
	}: { customers: Customer[]; onselect: (c: Customer) => void; minRows?: number } = $props();

	// Pads the table with invisible rows up to `minRows` so the container stays
	// the same height on a partial last page instead of shrinking/jumping.
	const fillerCount = $derived(Math.max(0, minRows - customers.length));
</script>

<div
	class="hidden overflow-hidden rounded-lg border border-slate-200 md:block dark:border-slate-800"
>
	<table class="w-full divide-y divide-slate-200 dark:divide-slate-800">
		<thead class="bg-slate-50 dark:bg-slate-900/60">
			<tr
				class="text-left text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400"
			>
				<th class="px-4 py-3">Nombre</th>
				<th class="px-4 py-3">Email</th>
				<th class="px-4 py-3">Estado</th>
				<th class="hidden px-4 py-3 lg:table-cell">Registro</th>
				<th class="px-4 py-3"><span class="sr-only">Acciones</span></th>
			</tr>
		</thead>
		<tbody class="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
			{#each customers as customer (customer.id)}
				<tr class="text-sm transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60">
					<td class="px-4 py-3">
						<div class="flex items-center gap-3">
							<span
								class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300"
							>
								{initials(customer.name)}
							</span>
							<span class="font-medium text-slate-900 dark:text-slate-100">{customer.name}</span>
						</div>
					</td>
					<td class="px-4 py-3">
						<a
							href="mailto:{customer.email}"
							class="text-slate-600 hover:text-indigo-600 hover:underline dark:text-slate-300 dark:hover:text-indigo-400"
						>
							{customer.email}
						</a>
					</td>
					<td class="px-4 py-3"><StatusBadge status={customer.status} /></td>
					<td class="hidden px-4 py-3 text-slate-500 lg:table-cell dark:text-slate-400">
						{formatDate(customer.createdAt)}
					</td>
					<td class="px-4 py-3 text-right">
						<button
							type="button"
							class="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:text-indigo-400"
							onclick={() => onselect(customer)}
						>
							Ver detalle
						</button>
					</td>
				</tr>
			{/each}
			{#each { length: fillerCount } as _, i (i)}
				<tr aria-hidden="true" class="text-sm">
					<td class="px-4 py-3">
						<div class="flex items-center gap-3">
							<span class="invisible flex h-8 w-8 shrink-0 items-center justify-center">··</span>
							<span class="invisible font-medium">—</span>
						</div>
					</td>
					<td class="px-4 py-3"><span class="invisible">—</span></td>
					<td class="px-4 py-3"><span class="invisible">—</span></td>
					<td class="hidden px-4 py-3 lg:table-cell"><span class="invisible">—</span></td>
					<td class="px-4 py-3 text-right"><span class="invisible">Ver detalle</span></td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
