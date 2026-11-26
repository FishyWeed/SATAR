<script lang="ts">
	import StartButton from './StartButton.svelte';

	let { home }: { home: string | null } = $props();
</script>

<section class="final" aria-labelledby="final-title">
	<div class="final__scene" aria-hidden="true">
		<img class="final__far" data-speed="-0.05" src="/img/forest-far-sm.webp" alt="" />
		<div class="final__shaft" id="shaft"><i></i></div>
		<img class="final__mid" data-speed="-0.1" src="/img/forest-mid-sm.webp" alt="" />
		<div class="final__path"><i></i></div>
		<!-- No parallax on this ground: it must stay on the section bottom, or a gap opens under it at the page end. -->
		<img class="final__ground" src="/img/forest-ground-sm.webp" alt="" />
	</div>
	<div class="final__content s-reveal">
		<img src="/img/logos/noctua-mark-lumen.svg" alt="" class="final__owl" />
		<h2 id="final-title" class="display">Create your organization's <em>register.</em></h2>
		<p class="lede">Set it up in a few minutes. Invite your team with a single-use link.</p>
		<StartButton {home} />
	</div>
</section>
