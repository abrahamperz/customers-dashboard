<script lang="ts">
	type Variant = 'success' | 'warning' | 'danger' | 'neutral';

	let { variant = 'neutral', label }: { variant?: Variant; label: string } = $props();

	const CLASSES: Record<Variant, string> = {
		success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
		warning: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
		danger: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
		neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
	};
</script>

<span
	class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium {CLASSES[variant]}"
>
	{label}
</span>
