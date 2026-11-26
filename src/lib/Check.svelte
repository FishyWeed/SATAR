<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		name,
		value,
		checked = false,
		children
	}: { name: string; value?: string | number; checked?: boolean; children: Snippet } = $props();
</script>

<label class="s-check">
	<input type="checkbox" {name} {value} {checked} />
	<span class="s-check__box">
		<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
	</span>
	{@render children()}
</label>
