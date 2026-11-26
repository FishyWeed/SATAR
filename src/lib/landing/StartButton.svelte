<script lang="ts">
	import Icon from '#lib/Icon.svelte';

	let { home }: { home: string | null } = $props();
</script>

<a class="s-btn s-btn--primary s-btn--lg glow" href={home ?? '/signup'}>
	{home ? 'Open SATAR' : 'Get started'}<Icon name="arrow-right" />
</a>
