<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '#lib/Icon.svelte';

	let { id, title, children }: { id: string; title: string; children: Snippet } = $props();
	let dialog: HTMLDialogElement;

	export function open() {
		window.SATAR.dialog(dialog).open();
	}
</script>

<dialog class="s-dialog" bind:this={dialog} aria-labelledby={id}>
	<div class="s-dialog__head">
		<h2 class="s-dialog__title" {id}>{title}</h2>
		<button class="s-btn s-btn--ghost s-btn--icon" type="button" data-close aria-label="Close">
			<Icon name="x" class="s-ic--md" />
		</button>
	</div>
	{@render children()}
</dialog>
