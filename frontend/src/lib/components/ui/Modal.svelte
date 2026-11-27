<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, onclose, children }: { title: string; onclose: () => void; children: Snippet } =
		$props();

	let dialogEl: HTMLDivElement | undefined;

	function handleWindowKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			onclose();
		}
	}

	function trapTab(event: KeyboardEvent) {
		if (event.key !== 'Tab' || !dialogEl) return;
		const focusable = dialogEl.querySelectorAll<HTMLElement>(
			'button, a[href], input, [tabindex]:not([tabindex="-1"])'
		);
		if (focusable.length === 0) return;
		const first = focusable[0];
		const last = focusable[focusable.length - 1];
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	}

	function setupFocus(node: HTMLDivElement) {
		dialogEl = node;
		const focusable = node.querySelector<HTMLElement>(
			'button, a[href], input, [tabindex]:not([tabindex="-1"])'
		);
		(focusable ?? node).focus();
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div
	class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
	role="presentation"
	onclick={onclose}
>
	<div
		use:setupFocus
		role="dialog"
		aria-modal="true"
		aria-label={title}
		tabindex="-1"
		class="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-xl dark:bg-slate-900"
		onclick={(event) => event.stopPropagation()}
		onkeydown={trapTab}
	>
		<div class="mb-4 flex items-center justify-between">
			<h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
			<button
				type="button"
				onclick={onclose}
				aria-label="Cerrar"
				class="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
			>
				✕
			</button>
		</div>
		{@render children()}
	</div>
</div>
