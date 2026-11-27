<script lang="ts">
	import Modal from '#lib/components/ui/Modal.svelte';
	import StatusBadge from './StatusBadge.svelte';
	import { formatDate } from '#lib/utils/format-date.ts';
	import type { Customer } from '#lib/types/customer.ts';

	let { customer, onclose }: { customer: Customer; onclose: () => void } = $props();
</script>

<Modal title="Detalle del cliente" {onclose}>
	<dl class="space-y-4 text-sm">
		<div>
			<dt class="font-medium text-slate-500 dark:text-slate-400">Nombre</dt>
			<dd class="text-slate-900 dark:text-slate-100">{customer.name}</dd>
		</div>
		<div>
			<dt class="font-medium text-slate-500 dark:text-slate-400">Email</dt>
			<dd>
				<a
					href="mailto:{customer.email}"
					class="text-indigo-600 hover:underline dark:text-indigo-400"
				>
					{customer.email}
				</a>
			</dd>
		</div>
		<div>
			<dt class="font-medium text-slate-500 dark:text-slate-400">Estado</dt>
			<dd><StatusBadge status={customer.status} /></dd>
		</div>
		<div>
			<dt class="font-medium text-slate-500 dark:text-slate-400">Fecha de registro</dt>
			<dd class="text-slate-900 dark:text-slate-100">{formatDate(customer.createdAt)}</dd>
		</div>
		<div>
			<dt class="font-medium text-slate-500 dark:text-slate-400">ID</dt>
			<dd class="font-mono text-xs text-slate-500 dark:text-slate-400">{customer.id}</dd>
		</div>
	</dl>
</Modal>
