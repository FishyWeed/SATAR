<script lang="ts">
	// Every link here reloads the page, so the scroll script of the landing page (static/js/landing.js) never runs on another page.
	import { onMount } from 'svelte';
	import Icon from '#lib/Icon.svelte';
	import Features from '#lib/landing/Features.svelte';
	import FinalCall from '#lib/landing/FinalCall.svelte';
	import Gallery from '#lib/landing/Gallery.svelte';
	import Hero from '#lib/landing/Hero.svelte';
	import HowItWorks from '#lib/landing/HowItWorks.svelte';
	import LandingFooter from '#lib/landing/LandingFooter.svelte';
	import LandingHeader from '#lib/landing/LandingHeader.svelte';
	import Preview from '#lib/landing/Preview.svelte';
	import Problems from '#lib/landing/Problems.svelte';
	import Roles from '#lib/landing/Roles.svelte';
	import { toTop } from '#lib/landing/scroll.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// The back-to-top button shows once the hero is out of view.
	let scrolled = $state(false);

	onMount(() => {
		if (location.hash === '#main') history.replaceState(history.state, '', '/');
		document.body.classList.add('landing');
		const script = Object.assign(document.createElement('script'), { src: '/js/landing.js' });
		document.body.append(script);
		const onScroll = () => (scrolled = scrollY > innerHeight);
		addEventListener('scroll', onScroll, { passive: true });
		onScroll();
		return () => {
			document.body.classList.remove('landing');
			script.remove();
			removeEventListener('scroll', onScroll);
		};
	});
</script>

<svelte:head>
	<title>SATAR by Noctua · Keep watch over every AI tool your team uses</title>
	<meta
		name="description"
		content="SATAR, the Shadow AI Tool Approval Register by Noctua. Staff check which AI tools are approved, request new ones, and every decision is kept for audit."
	/>
	<link rel="preload" href="/img/forest-mid.webp" as="image" />
	<link rel="stylesheet" href="/css/landing.css" />
</svelte:head>

<div data-sveltekit-reload style="display:contents">
	<LandingHeader home={data.home} />
	<main id="main" tabindex="-1">
		<Hero home={data.home} />
		<Preview />
		<Problems />
		<HowItWorks />
		<Features />
		<Gallery />
		<Roles />
		<FinalCall home={data.home} />
	</main>
	<button
		class="s-btn s-btn--glass s-btn--icon to-top"
		class:is-shown={scrolled}
		type="button"
		onclick={toTop}
		aria-label="Back to top"
		tabindex={scrolled ? 0 : -1}
	>
		<Icon name="arrow-up" />
	</button>
	<LandingFooter home={data.home} />
</div>
