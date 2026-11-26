<script lang="ts">
	// No role: the page's own messages stay the first status on the page (the unit tests read it).
	import Icon from '#lib/Icon.svelte';

	let { orgName }: { orgName: string | null } = $props();
</script>

<div class="s-banner s-banner--info owner-bar">
	<Icon name="building" class="s-ic--md s-banner__icon" />
	<div class="s-banner__body">
		<p><strong>You manage {orgName} as the platform Owner.</strong></p>
		<p>You have the rights of its Administrator.</p>
	</div>
	<form method="POST" action="/owner?/leave" data-sveltekit-reload>
		<button class="s-btn s-btn--secondary s-btn--sm">
			<Icon name="arrow-left" />Back to organizations
		</button>
	</form>
</div>
