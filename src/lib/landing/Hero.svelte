<script lang="ts">
	import StartButton from './StartButton.svelte';

	let { home }: { home: string | null } = $props();

	const RAYS = [
		'--x:-4deg;--w:7vw;--o:.55;--d:0s',
		'--x:-11deg;--w:4vw;--o:.35;--d:-3s',
		'--x:6deg;--w:9vw;--o:.5;--d:-6s',
		'--x:15deg;--w:3vw;--o:.3;--d:-2s',
		'--x:-19deg;--w:5vw;--o:.25;--d:-8s',
		'--x:24deg;--w:6vw;--o:.2;--d:-5s',
		'--x:1deg;--w:2.5vw;--o:.7;--d:-1s'
	];
	const SPARK =
		'M12 2c.5 5.3 4.7 9.5 10 10-5.3.5-9.5 4.7-10 10-.5-5.3-4.7-9.5-10-10 5.3-.5 9.5-4.7 10-10z';
	const forest = (name: string) =>
		`/img/forest-${name}-sm.webp 1200w, /img/forest-${name}.webp 2400w`;
</script>

<section class="hero" aria-labelledby="hero-title">
	<div class="scene" aria-hidden="true">
		<div class="scene__sky" data-speed="0.6"></div>
		<div class="scene__glow" data-speed="0.55" data-fade="1.1"></div>
		<img
			class="scene__layer scene__far"
			data-speed="0.5"
			data-scale="0.08"
			src="/img/forest-far.webp"
			srcset={forest('far')}
			sizes="100vw"
			alt=""
		/>
		<div class="rays" data-speed="0.46" data-fade="1.4">
			{#each RAYS as ray (ray)}<i style={ray}></i>{/each}
		</div>
		<div class="scene__fog scene__fog--1" data-speed="0.42"></div>
		<img
			class="scene__layer scene__mid"
			data-speed="0.32"
			data-scale="0.05"
			src="/img/forest-mid.webp"
			srcset={forest('mid')}
			sizes="100vw"
			alt=""
		/>
		<div class="owl-flight" data-speed="0.28"><img src="/img/owl-flight.svg" alt="" /></div>
		<div class="scene__fog scene__fog--2" data-speed="0.2"></div>
		<img
			class="scene__layer scene__near"
			data-speed="0.12"
			data-scale="0.04"
			src="/img/forest-near.webp"
			srcset={forest('near')}
			sizes="100vw"
			alt=""
		/>
		<canvas class="motes" data-speed="0.3"></canvas>
		<div class="lantern"></div>
	</div>

	<div class="poster" aria-hidden="true" data-speed="0.15" data-fade="0.6">
		<span class="poster__br"><span class="scroll-cue"><i></i></span></span>
		{#each [1, 2] as n (n)}
			<svg class="spark spark--{n}" viewBox="0 0 24 24"><path d={SPARK} /></svg>
		{/each}
	</div>

	<div class="hero__content" data-speed="0.34" data-fade="0.75">
		<p class="pill s-glass hero-in" style="--i:0">
			<span class="pill__dot"></span>Shadow AI Tool Approval Register
		</p>
		<h1 class="hero__title" id="hero-title">
			<span class="line hero-in" style="--i:1">Keep watch over</span>
			<span class="line hero-in" style="--i:2">every AI tool</span>
			<span class="line hero-in" style="--i:3"><em>your team uses.</em></span>
		</h1>
		<p class="hero__lede hero-in" style="--i:4">
			SATAR is the approval register for generative AI at work. Staff check what is approved,
			request what is new, and every decision is kept for audit.
		</p>
		<div class="hero__ctas hero-in" style="--i:5">
			<StartButton {home} />
			{#if !home}
				<a class="s-btn s-btn--glass s-btn--lg" href="/login">Sign in</a>
			{/if}
		</div>
	</div>
	<img
		class="scene__ground"
		data-speed="-0.12"
		src="/img/forest-ground.webp"
		srcset={forest('ground')}
		sizes="100vw"
		alt=""
		aria-hidden="true"
	/>
</section>
