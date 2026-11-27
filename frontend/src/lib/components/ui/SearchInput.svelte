<script lang="ts">
	import { untrack } from 'svelte';

	let {
		value = $bindable(''),
		placeholder = 'Buscar por nombre o email…',
		debounceMs = 200
	}: { value?: string; placeholder?: string; debounceMs?: number } = $props();

	let local = $state(value);
	let timer: ReturnType<typeof setTimeout> | undefined;

	// Keeps the input in sync when `value` changes from the outside
	// (e.g. "Limpiar filtros" or a URL navigation), without fighting the debounce.
	// `local` is read through `untrack` so writing it from handleInput below
	// doesn't re-trigger this effect and stomp on the keystroke you just typed.
	$effect(() => {
		if (value !== untrack(() => local)) local = value;
	});

	function handleInput(event: Event) {
		local = (event.target as HTMLInputElement).value;
		clearTimeout(timer);
		timer = setTimeout(() => {
			value = local;
		}, debounceMs);
	}
</script>

<div class="relative">
	<input
		type="search"
		{placeholder}
		value={local}
		oninput={handleInput}
		aria-label={placeholder}
		class="w-full rounded-md border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
	/>
	<svg
		class="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400"
		viewBox="0 0 20 20"
		fill="currentColor"
	>
		<path
			fill-rule="evenodd"
			d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
			clip-rule="evenodd"
		/>
	</svg>
</div>
