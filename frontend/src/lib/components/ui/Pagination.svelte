<script lang="ts">
	let {
		page,
		totalPages,
		onchange
	}: { page: number; totalPages: number; onchange: (page: number) => void } = $props();
</script>

<nav
	class="flex items-center justify-between gap-4 border-t border-slate-200 pt-3 dark:border-slate-800"
	aria-label="Paginación"
>
	<button
		type="button"
		disabled={page <= 1}
		onclick={() => onchange(page - 1)}
		class="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:pointer-events-none disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
	>
		← Anterior
	</button>

	<span class="text-sm text-slate-500 dark:text-slate-400">
		Página {page} de {totalPages}
	</span>

	<button
		type="button"
		disabled={page >= totalPages}
		onclick={() => onchange(page + 1)}
		class="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:pointer-events-none disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
	>
		Siguiente →
	</button>
</nav>
