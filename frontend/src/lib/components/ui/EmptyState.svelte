<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, description, action }: { title: string; description?: string; action?: Snippet } =
		$props();
</script>

<div
	class="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 p-10 text-center dark:border-slate-700"
>
	<p class="text-base font-medium text-slate-900 dark:text-slate-100">{title}</p>
	{#if description}
		<p class="text-sm text-slate-500 dark:text-slate-400">{description}</p>
	{/if}
	{#if action}
		<div class="mt-2">{@render action()}</div>
	{/if}
</div>
