<script lang="ts">
	let { class: className = 'h-4 w-full' }: { class?: string } = $props();
</script>

<div class="animate-pulse rounded-md bg-slate-200 dark:bg-slate-700 {className}"></div>
