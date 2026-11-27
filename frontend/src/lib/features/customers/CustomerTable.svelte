<script lang="ts">
	import StatusBadge from './StatusBadge.svelte';
	import { formatDate } from '#lib/utils/format-date.ts';
	import type { Customer } from '#lib/types/customer.ts';

	let { customers, onselect }: { customers: Customer[]; onselect: (c: Customer) => void } =
		$props();
</script>

<table class="hidden w-full md:table">
	<thead>
		<tr
			class="border-b border-slate-200 text-left text-xs font-medium tracking-wide text-slate-500 uppercase dark:border-slate-700 dark:text-slate-400"
		>
			<th class="px-4 py-3">Nombre</th>
			<th class="px-4 py-3">Email</th>
			<th class="px-4 py-3">Estado</th>
			<th class="hidden px-4 py-3 lg:table-cell">Registro</th>
			<th class="px-4 py-3"><span class="sr-only">Acciones</span></th>
		</tr>
	</thead>
	<tbody class="divide-y divide-slate-200 dark:divide-slate-800">
		{#each customers as customer (customer.id)}
			<tr class="text-sm">
				<td class="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{customer.name}</td>
				<td class="px-4 py-3">
					<a
						href="mailto:{customer.email}"
						class="text-indigo-600 hover:underline dark:text-indigo-400"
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
						class="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
						onclick={() => onselect(customer)}
					>
						Ver detalle
					</button>
				</td>
			</tr>
		{/each}
	</tbody>
</table>
