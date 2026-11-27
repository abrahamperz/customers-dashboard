<script lang="ts">
	import Button from './Button.svelte';

	let { message, onretry }: { message: string; onretry: () => void } = $props();
</script>

<div
	class="flex flex-col items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-900 dark:bg-rose-950/40"
>
	<p class="text-sm font-medium text-rose-700 dark:text-rose-300">{message}</p>
	<Button variant="secondary" onclick={onretry}>Reintentar</Button>
</div>
