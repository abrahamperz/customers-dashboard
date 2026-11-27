<script lang="ts">
	import Modal from '#lib/components/ui/Modal.svelte';
	import StatusBadge from './StatusBadge.svelte';
	import { formatDate } from '#lib/utils/format-date.ts';
	import { initials } from '#lib/utils/initials.ts';
	import type { Customer } from '#lib/types/customer.ts';

	let { customer, onclose }: { customer: Customer; onclose: () => void } = $props();
</script>

<Modal title="Detalle del cliente" {onclose}>
	<div class="flex items-center gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
		<span
			class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-base font-semibold text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300"
		>
			{initials(customer.name)}
		</span>
		<div class="min-w-0">
			<p class="truncate text-base font-semibold text-slate-900 dark:text-slate-100">
				{customer.name}
			</p>
			<div class="mt-1"><StatusBadge status={customer.status} /></div>
		</div>
	</div>

	<dl class="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
		<div class="col-span-2">
			<dt class="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
				Email
			</dt>
			<dd class="mt-1">
				<a
					href="mailto:{customer.email}"
					class="text-indigo-600 hover:underline dark:text-indigo-400"
				>
					{customer.email}
				</a>
			</dd>
		</div>
		<div>
			<dt class="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
				Fecha de registro
			</dt>
			<dd class="mt-1 text-slate-900 dark:text-slate-100">{formatDate(customer.createdAt)}</dd>
		</div>
		<div>
			<dt class="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
				ID
			</dt>
			<dd class="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">{customer.id}</dd>
		</div>
	</dl>
</Modal>
