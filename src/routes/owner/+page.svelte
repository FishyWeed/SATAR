<script lang="ts">
	import Empty from '#lib/Empty.svelte';
	import Msg from '#lib/Msg.svelte';
	import PageHead from '#lib/PageHead.svelte';
	import Stats from '#lib/Stats.svelte';
	import TableWrap from '#lib/TableWrap.svelte';
	import { keepInUrl } from '#lib/live.ts';
	import { fmtDate } from '#lib/rules.ts';
	import Badge from '#lib/Badge.svelte';
	import Icon from '#lib/Icon.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	// The page has every organization and filters the list by name itself, so a change shows at once.
	let q = $derived(data.q);
	const orgs = $derived(
		data.orgs.filter((o) => o.name.toLowerCase().includes(q.trim().toLowerCase()))
	);
	$effect(() => keepInUrl({ q: q.trim() }));

	// Deactivating or reactivating an organization changes who can sign in, so it asks first.
	function confirmToggle(e: SubmitEvent, o: { name: string; users: number; active: boolean }) {
		const f = e.currentTarget as HTMLFormElement;
		if (f.dataset.confirmed) return;
		e.preventDefault();
		const opts = o.active
			? {
					title: `Deactivate ${o.name}?`,
					body: `Its ${o.users} users cannot sign in until you reactivate it. No data is deleted.`,
					confirm: 'Deactivate'
				}
			: {
					title: `Reactivate ${o.name}?`,
					body: 'Its users can sign in again.',
					confirm: 'Reactivate',
					danger: false
				};
		window.SATAR.confirm(opts).then((ok) => {
			if (ok) {
				f.dataset.confirmed = '1';
				f.requestSubmit();
			}
		});
	}
</script>

<PageHead
	title="Organizations"
	desc="Every organization on SATAR. Rename one, or manage it to change its users, departments and catalogue."
/>
<Msg {form} />
<Stats
	items={[
		{ label: 'Organizations', value: orgs.length, icon: 'building' },
		{ label: 'Active', value: orgs.filter((o) => o.active).length, icon: 'check-circle' },
		{ label: 'Users in total', value: orgs.reduce((n, o) => n + o.users, 0), icon: 'users' }
	]}
/>
<section class="s-section">
	<form onsubmit={(e) => e.preventDefault()} method="GET" class="s-search" role="search">
		<div class="s-input-group">
			<span class="s-input-lead"><Icon name="search" /></span>
			<label class="s-sr" for="q">Search organizations by name</label>
			<input
				class="s-input"
				id="q"
				name="q"
				placeholder="Search by name"
				value={q}
				oninput={(e) => (q = e.currentTarget.value)}
			/>
		</div>
		<button class="s-btn s-btn--secondary">Search</button>
	</form>
	{#if orgs.length}
		<TableWrap label="Organizations" md>
			<thead>
				<tr>
					<th scope="col">Organization</th><th scope="col">Administrators</th><th
						scope="col"
						class="is-num"
					>
						Users
					</th><th scope="col">Created</th><th scope="col">Status</th><th
						scope="col"
						class="s-actions"
					>
						<span class="s-sr">Action</span>
					</th>
				</tr>
			</thead>
			<tbody>
				{#each orgs as o (o.id)}
					<tr>
						<td data-label="Organization">
							<form
								method="POST"
								action="?/rename"
								class="rename"
								style="justify-content:flex-start"
								novalidate
							>
								<input type="hidden" name="id" value={o.id} />
								<label class="s-sr" for="on{o.id}">Name of {o.name}</label>
								<input class="s-input" id="on{o.id}" name="name" maxlength="80" value={o.name} />
								<button class="s-btn s-btn--secondary s-btn--sm">Save</button>
							</form>
						</td><td data-label="Administrators">{o.admins}</td>
						<td data-label="Users" class="is-num">{o.users}</td><td data-label="Created">
							{fmtDate(o.created)}
						</td>
						<td data-label="Status"><Badge kind={o.active ? 'active' : 'inactive'} /></td>
						<td data-label="Action" class="s-actions">
							<div class="s-btn-row" style="justify-content:flex-end">
								<form method="POST" action="?/manage" data-sveltekit-reload>
									<input type="hidden" name="id" value={o.id} />
									<button class="s-btn s-btn--primary s-btn--sm">
										<Icon name="settings" />Manage
									</button>
								</form>
								<form method="POST" action="?/toggle" onsubmit={(e) => confirmToggle(e, o)}>
									<input type="hidden" name="id" value={o.id} />
									<button class="s-btn s-btn--secondary s-btn--sm">
										<Icon name={o.active ? 'power' : 'refresh'} />{o.active
											? 'Deactivate'
											: 'Reactivate'}
									</button>
								</form>
							</div>
						</td>
					</tr>
				{/each}
			</tbody>
		</TableWrap>
	{:else}
		<Empty ic="building" title="No organization found" text="Check the spelling of the name." />
	{/if}
</section>
