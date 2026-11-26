<script lang="ts">
	import { ICON_PATHS } from '#lib/ui.ts';

	let { name, class: extra = '' }: { name: string; class?: string } = $props();
</script>

<svg class={['s-ic', extra]} viewBox="0 0 24 24" aria-hidden="true">
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- fixed path data from ui.ts, never user text -->
	{@html ICON_PATHS[name] ?? ICON_PATHS.info}
</svg>
