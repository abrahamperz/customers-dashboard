<script lang="ts">
	import type { StatusFilterValue } from './customers.state.svelte';
	import { STATUS_LABELS } from '#lib/types/customer.ts';

	let {
		value,
		counts,
		onchange
	}: {
		value: StatusFilterValue;
		counts: Record<StatusFilterValue, number>;
		onchange: (next: StatusFilterValue) => void;
	} = $props();

	const OPTIONS: { value: StatusFilterValue; label: string }[] = [
		{ value: 'ALL', label: 'Todos' },
		{ value: 'ACTIVE', label: STATUS_LABELS.ACTIVE },
		{ value: 'PENDING', label: STATUS_LABELS.PENDING },
		{ value: 'BLOCKED', label: STATUS_LABELS.BLOCKED }
	];
</script>

<div
	class="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
	role="group"
	aria-label="Filtrar por estado"
>
	{#each OPTIONS as option (option.value)}
		<button
			type="button"
			aria-pressed={value === option.value}
			onclick={() => onchange(option.value)}
			class="w-full rounded-full px-3 py-1.5 text-sm font-medium transition sm:w-auto {value ===
			option.value
				? 'bg-indigo-600 text-white'
				: 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'}"
		>
			{option.label} <span class="opacity-70">({counts[option.value]})</span>
		</button>
	{/each}
</div>
