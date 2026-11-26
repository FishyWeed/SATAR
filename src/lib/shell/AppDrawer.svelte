<script lang="ts">
	// The phone menu. The layout wires it to the design system drawer (bind:element) after each page change.
	import Icon from '#lib/Icon.svelte';
	import MenuLinks from './MenuLinks.svelte';
	import type { MenuItem } from './menus.ts';

	let {
		element = $bindable(),
		mark,
		role,
		org,
		menu,
		current,
		onclose,
		onclosed
	}: {
		element?: HTMLElement;
		mark: string;
		role: string;
		org: string;
		menu: MenuItem[];
		current: string | undefined;
		onclose: () => void;
		onclosed: () => void;
	} = $props();
</script>

<div class="s-drawer__scrim"></div>
<aside
	class="s-drawer"
	id="drawer"
	aria-label="Menu"
	bind:this={element}
	ontransitionend={() => {
		if (!element?.classList.contains('is-open')) onclosed();
	}}
>
	<div class="s-drawer__head">
		<span class="s-brand">
			<img src={mark} alt="" style="height:22px" /><span class="s-brand__word">SATAR</span>
		</span>
		<button
			class="s-btn s-btn--ghost s-btn--icon"
			type="button"
			data-close
			aria-label="Close menu"
			onclick={onclose}
		>
			<Icon name="x" class="s-ic--md" />
		</button>
	</div>
	<p class="s-eyebrow" style="padding:4px 12px 8px">{role}{org ? ` · ${org}` : ''}</p>
	<nav><MenuLinks {menu} {current} /></nav>
	<div style="margin-top:auto;border-top:1px solid var(--border);padding-top:8px">
		<nav>
			<a href="/profile"><Icon name="user" class="s-ic--md" />My profile</a>
			<form method="POST" action="/profile?/signout">
				<button><Icon name="log-out" class="s-ic--md" />Sign out</button>
			</form>
		</nav>
	</div>
</aside>
