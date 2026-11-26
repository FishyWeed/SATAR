<script lang="ts">
	import { SECTIONS, toTop } from './scroll.ts';

	let { home }: { home: string | null } = $props();

	const account = $derived(
		home
			? [
					[home, 'Open SATAR'],
					['/profile', 'My profile']
				]
			: [
					['/login', 'Sign in'],
					['/signup', 'Sign up']
				]
	);
</script>

<footer class="s-footer">
	<div class="s-footer__inner">
		<div class="s-footer__brand">
			<img
				src="/img/logos/satar-logo-lumen.svg"
				alt="SATAR, Shadow AI Tool Approval Register"
				style="height:56px;width:auto"
			/>
			<p>
				SATAR keeps a register of the generative AI tools your organization approves, with a
				two-step check and an audit log for compliance.
			</p>
			<a class="noctua-sig" href="/" onclick={toTop}>
				<img src="/img/logos/noctua-logo-lumen.svg" alt="Noctua" style="height:32px;width:auto" />
			</a>
		</div>
		<div>
			<h4>Product</h4>
			<ul>
				{#each SECTIONS.filter(([href]) => href !== '#problem') as [href, label] (href)}
					<li><a {href}>{label}</a></li>
				{/each}
			</ul>
		</div>
		<div>
			<h4>Account</h4>
			<ul>
				{#each account as [href, label] (href)}
					<li><a {href}>{label}</a></li>
				{/each}
			</ul>
		</div>
	</div>
	<div class="s-footer__base">
		<span>© 2026 Noctua. All rights reserved.</span><span>Made in Kuala Lumpur</span>
	</div>
</footer>
