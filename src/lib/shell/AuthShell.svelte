<script lang="ts">
	import type { Snippet } from 'svelte';
	import Brand from './Brand.svelte';

	let { mark, children }: { mark: string; children: Snippet } = $props();
</script>

<a class="s-skip" href="#main">Skip to content</a>
<div class="s-auth">
	<div class="s-auth__art" aria-hidden="true">
		<div class="auth-art">
			<div class="bg"></div>
			<img src="/img/forest-far-sm.webp" alt="" />
			<div class="rays"></div>
			<img src="/img/forest-mid-sm.webp" alt="" /><img src="/img/forest-near-sm.webp" alt="" /><img
				src="/img/forest-ground-sm.webp"
				alt=""
			/>
			<a class="brand" href="/" tabindex="-1" data-sveltekit-reload>
				<img src="/img/logos/satar-logo-lumen.svg" alt="" />
			</a>
			<div class="quote">
				<p>Keep watch over every AI tool <em>your team uses.</em></p>
				<span class="s-eyebrow">Noctua · Shadow AI Tool Approval Register</span>
			</div>
		</div>
	</div>
	<main class="s-auth__panel view" id="main" tabindex="-1">
		<div class="auth-top"><Brand {mark} /></div>
		{@render children()}
	</main>
</div>
