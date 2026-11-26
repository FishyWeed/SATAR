<script lang="ts">
	import { SECTIONS, toMain, toTop } from './scroll.ts';

	let { home }: { home: string | null } = $props();
</script>

<a class="s-skip" href="/" onclick={toMain}>Skip to content</a>

<header class="s-pubheader" id="top">
	<a class="s-brand" href="/" onclick={toTop} aria-label="SATAR by Noctua, back to top">
		<img src="/img/logos/satar-mark-lumen.svg" alt="" style="height:22px" />
		<span class="s-brand__word">SATAR</span>
		<span class="brand-by">by Noctua</span>
	</a>
	<nav class="s-pubheader__links" aria-label="Sections">
		{#each SECTIONS as [href, label] (href)}
			<a {href}>{label}</a>
		{/each}
	</nav>
	<div class="s-pubheader__end">
		{#if home}
			<a class="s-btn s-btn--primary" href={home}>Open SATAR</a>
		{:else}
			<a class="s-btn s-btn--ghost hide-phone" href="/login">Sign in</a>
			<a class="s-btn s-btn--primary" href="/signup">Get started</a>
		{/if}
	</div>
</header>
