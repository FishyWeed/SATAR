<script lang="ts">
	import { onMount } from 'svelte';
	import { followPageScroll } from './gallery.ts';

	const SHOTS = [
		['employee-home', 'Employee home with stat cards and recent requests', 'Employee home'],
		[
			'request-new',
			'Form to request a new AI tool with a guide to the four data classes',
			'Request a tool'
		],
		['request-detail', 'Request details with a four-step progress indicator', 'Follow a request'],
		['manager-review', 'Manager review with approve and reject choices', 'Manager review'],
		['risk-check', 'Reviewer risk check with risk level, data class and decision', 'Risk check'],
		['register', 'The catalogue of AI tools on a phone', 'Catalogue on a phone'],
		['tool-detail', 'Tool details showing the data class it is approved for', 'Tool details'],
		['admin', 'Administrator dashboard with a chart of tools by risk level', 'Dashboard'],
		['report', 'Printable AI tool register report', 'Printable report']
	];

	let gallery: HTMLElement, track: HTMLElement;

	onMount(() => followPageScroll(gallery, track));
</script>

<section class="inside" id="inside" aria-labelledby="inside-title">
	<div class="wrap">
		<header class="section-head section-head--center s-reveal">
			<p class="s-eyebrow">Screens</p>
			<h2 id="inside-title" class="display">Calm screens for <em>clear decisions.</em></h2>
			<p class="lede">Drag, scroll or use the arrows to look around the app.</p>
		</header>
	</div>
	<div class="s-gallery s-reveal" data-gallery aria-label="Screens from SATAR" bind:this={gallery}>
		{#each SHOTS as [file, alt, caption] (file)}
			<img src="/img/shots/{file}.webp" {alt} data-caption={caption} />
		{/each}
	</div>
	<div class="inside__track" aria-hidden="true" bind:this={track}></div>
</section>
