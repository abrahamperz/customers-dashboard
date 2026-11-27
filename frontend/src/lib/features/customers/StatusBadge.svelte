<script lang="ts">
	import Badge from '#lib/components/ui/Badge.svelte';
	import { STATUS_LABELS, type CustomerStatus } from '#lib/types/customer.ts';

	let { status }: { status: CustomerStatus } = $props();

	const VARIANTS: Record<CustomerStatus, 'success' | 'warning' | 'danger'> = {
		ACTIVE: 'success',
		PENDING: 'warning',
		BLOCKED: 'danger'
	};
</script>

<Badge variant={VARIANTS[status]} label={STATUS_LABELS[status]} />
