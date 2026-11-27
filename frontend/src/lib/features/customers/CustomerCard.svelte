<script lang="ts">
	import StatusBadge from './StatusBadge.svelte';
	import { formatDate } from '#lib/utils/format-date.ts';
	import type { Customer } from '#lib/types/customer.ts';

	let { customers, onselect }: { customers: Customer[]; onselect: (c: Customer) => void } =
		$props();
</script>

<div class="grid gap-3 md:hidden">
	{#each customers as customer (customer.id)}
		<div
			class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
		>
			<div class="flex items-start justify-between gap-2">
				<div>
					<p class="font-medium text-slate-900 dark:text-slate-100">{customer.name}</p>
					<a
						href="mailto:{customer.email}"
						class="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
					>
						{customer.email}
					</a>
				</div>
				<StatusBadge status={customer.status} />
			</div>
			<div
				class="mt-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400"
			>
				<span>{formatDate(customer.createdAt)}</span>
				<button
					type="button"
					class="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
					onclick={() => onselect(customer)}
				>
					Ver detalle
				</button>
			</div>
		</div>
	{/each}
</div>
