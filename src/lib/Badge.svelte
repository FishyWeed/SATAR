<script lang="ts">
	import Icon from '#lib/Icon.svelte';
	import { BADGES } from '#lib/ui.ts';

	let { kind, text }: { kind: string | null | undefined; text?: string } = $props();

	const known = $derived(kind ? BADGES[kind.toLowerCase().replace(/\s+/g, '-')] : undefined);
</script>

{#if !kind}
	<span class="s-muted">Not set</span>
{:else if !known}
	<span class="s-badge s-badge--neutral">{text ?? kind}</span>
{:else}
	<span class="s-badge s-badge--{known.modifier}">
		{#if known.dot}<span
				class={['s-dot', known.dot === 'hollow' && 's-dot--hollow']}
				aria-hidden="true"
			></span>{:else if known.pips}<span class="s-pips" data-level={known.pips} aria-hidden="true">
				<i></i><i></i><i></i><i></i>
			</span>{:else if known.bars}<span class="s-bars3" data-level={known.bars} aria-hidden="true">
				<i></i><i></i><i></i>
			</span>{:else if known.icon}<Icon name={known.icon} class="s-ic--xs" />{/if}{text ??
			known.word}
	</span>
{/if}
