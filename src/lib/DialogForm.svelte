<script lang="ts">
	import type { Snippet } from 'svelte';

	let { action, submit, children }: { action: string; submit: string; children: Snippet } =
		$props();
</script>

<form method="POST" {action} novalidate>
	<div class="s-dialog__body">
		{@render children()}
	</div>
	<div class="s-dialog__foot">
		<button class="s-btn s-btn--secondary" type="button" data-close>Cancel</button><button
			class="s-btn s-btn--primary"
		>
			{submit}
		</button>
	</div>
</form>
