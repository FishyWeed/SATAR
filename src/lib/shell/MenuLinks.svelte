<script lang="ts">
	import Icon from '#lib/Icon.svelte';
	import type { MenuItem } from './menus.ts';

	let { menu, current }: { menu: MenuItem[]; current: string | undefined } = $props();
</script>

{#each menu as [href, icon, label] (href)}<a
		{href}
		aria-current={href === current ? 'page' : undefined}
	>
		<Icon name={icon} class="s-ic--md" />{label}
	</a>{/each}
