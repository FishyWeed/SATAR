<script lang="ts">
	import Icon from '#lib/Icon.svelte';

	let {
		user,
		org
	}: { user: { firstName: string; lastName: string; role: string | null }; org: string } = $props();
	const initials = $derived((user.firstName[0] ?? '') + (user.lastName[0] ?? ''));
</script>

<div class="s-user">
	<button
		class="s-user__btn"
		type="button"
		data-menu
		aria-controls="userMenu"
		aria-expanded="false"
		aria-haspopup="true"
	>
		<span class="s-avatar" aria-hidden="true">{initials}</span>
		<span class="s-user__meta">
			<b>{user.firstName} {user.lastName}</b><span>{user.role}</span>
		</span>
		<Icon name="chevron-down" class="s-muted" /><span class="s-sr">Open user menu</span>
	</button>
	<div class="s-menu" id="userMenu" hidden>
		<div class="s-menu__head">
			<b>{user.firstName} {user.lastName}</b><span>{user.role}</span><span>{org}</span>
		</div>
		<a class="s-menu__item" href="/profile"><Icon name="user" />My profile</a>
		<div class="s-menu__sep"></div>
		<form method="POST" action="/profile?/signout">
			<button class="s-menu__item"><Icon name="log-out" />Sign out</button>
		</form>
	</div>
</div>
