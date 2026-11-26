<script lang="ts">
	import '#lib/app.css';
	import { afterNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import Icon from '#lib/Icon.svelte';
	import AppDrawer from '#lib/shell/AppDrawer.svelte';
	import AuthShell from '#lib/shell/AuthShell.svelte';
	import Brand from '#lib/shell/Brand.svelte';
	import MenuLinks from '#lib/shell/MenuLinks.svelte';
	import OwnerBar from '#lib/shell/OwnerBar.svelte';
	import UserMenu from '#lib/shell/UserMenu.svelte';
	import { AUTH_PAGES, MENU, currentHref } from '#lib/shell/menus.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const path = $derived(page.url.pathname);
	const user = $derived(data.user);
	const kind = $derived(
		path === '/' ? 'landing' : AUTH_PAGES.includes(path) ? 'auth' : user?.role ? 'app' : 'bare'
	);
	const menu = $derived(user?.role ? MENU[user.role] : []);
	const current = $derived(currentHref(menu, path));
	const org = $derived(user?.orgName ?? (user?.role === 'Owner' ? 'SATAR platform' : ''));

	let day = $state(false);
	let drawerEl = $state<HTMLElement>();
	let drawer: { open(): void; close(): void } | undefined;
	let menuOpen = $state(false);
	const mark = $derived(`/img/logos/satar-mark-${day ? 'canopy' : 'lumen'}.svg`);

	function toggleTheme() {
		day = window.SATAR.theme(day ? 'night' : 'day') === 'day';
	}
	function openDrawer() {
		menuOpen = true;
		drawer?.open();
	}

	// A click anywhere in a date box opens its calendar, not only a click on the calendar icon.
	onMount(() => {
		const open = (e: MouseEvent) => {
			const t = e.target;
			if (t instanceof HTMLInputElement && t.type === 'date' && !t.readOnly && !t.disabled) {
				try {
					t.showPicker();
				} catch {
					/* the calendar is open already, or the browser has no picker */
				}
			}
		};
		document.addEventListener('click', open);
		return () => document.removeEventListener('click', open);
	});

	// After each page change: wire the design system behaviours of the new page and the phone menu.
	afterNavigate(() => {
		day = document.documentElement.dataset.theme === 'day';
		window.SATAR.hydrate(document);
		window.SATAR.reveal(document);
		if (drawerEl && !drawer) drawer = window.SATAR.drawer(drawerEl);
		if (!drawerEl) drawer = undefined;
	});
</script>

{#if kind === 'landing'}
	{@render children()}
{:else if kind === 'auth'}
	<AuthShell {mark}>{@render children()}</AuthShell>
{:else if kind === 'app' && user}
	<a class="s-skip" href="#main">Skip to content</a>
	<div class="s-shell">
		<header class="s-topbar">
			<button
				class="s-btn s-btn--ghost s-btn--icon s-menu-btn"
				type="button"
				aria-label="Open menu"
				aria-controls="drawer"
				aria-expanded={menuOpen}
				onclick={openDrawer}
			>
				<Icon name="menu" class="s-ic--md" />
			</button>
			<Brand {mark} />
			<nav class="s-nav" aria-label="{user.role} menu"><MenuLinks {menu} {current} /></nav>
			<div class="s-topbar__end">
				<button
					class="s-btn s-btn--ghost s-btn--icon"
					type="button"
					aria-label="Switch to {day ? 'night' : 'day'} theme"
					onclick={toggleTheme}
				>
					<Icon name={day ? 'moon' : 'sun'} class="s-ic--md" />
				</button>
				<UserMenu {user} {org} />
			</div>
		</header>
		<AppDrawer
			bind:element={drawerEl}
			{mark}
			role={user.role ?? ''}
			{org}
			{menu}
			{current}
			onclose={() => drawer?.close()}
			onclosed={() => (menuOpen = false)}
		/>
		<main class="s-main view" id="main" tabindex="-1">
			{#if user.asOwner}<OwnerBar orgName={user.orgName} />{/if}
			{@render children()}
		</main>
	</div>
{:else}
	<a class="s-skip" href="#main">Skip to content</a>
	<header class="s-topbar">
		<Brand {mark} />
		<div class="s-topbar__end">
			{#if user}
				<form method="POST" action="/profile?/signout">
					<button class="s-btn s-btn--ghost"><Icon name="log-out" />Sign out</button>
				</form>
			{:else}
				<a class="s-btn s-btn--ghost" href="/login">Sign in</a><a
					class="s-btn s-btn--primary"
					href="/signup"
				>
					Get started
				</a>
			{/if}
		</div>
	</header>
	<main class="s-main view" id="main" tabindex="-1">{@render children()}</main>
{/if}
