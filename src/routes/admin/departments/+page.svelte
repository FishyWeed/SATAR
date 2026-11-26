<script lang="ts">
	import Check from '#lib/Check.svelte';
	import Dialog from '#lib/Dialog.svelte';
	import DialogForm from '#lib/DialogForm.svelte';
	import Empty from '#lib/Empty.svelte';
	import Field from '#lib/Field.svelte';
	import Msg from '#lib/Msg.svelte';
	import PageHead from '#lib/PageHead.svelte';
	import TableWrap from '#lib/TableWrap.svelte';
	import Icon from '#lib/Icon.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let dialog: Dialog;
	let editing = $state<{ id: number; name: string } | null>(null);
	const depName = (id: number | null) => data.rows.find((r) => r.id === id)?.name ?? '-';

	function edit(d: { id: number; name: string }) {
		editing = d;
		dialog.open();
	}
</script>

<PageHead title="Manage Departments" desc="Managers approve requests from their own department." />
<Msg {form} />
<form method="POST" action="?/add" class="s-card inline-form" novalidate>
	<Field id="name" label="Department name">
		<input
			class="s-input"
			id="name"
			name="name"
			maxlength="50"
			placeholder="For example, Legal"
			value={form && 'name' in form ? form.name : ''}
		/>
	</Field>
	<button class="s-btn s-btn--primary"><Icon name="plus" />Add</button>
</form>
<section class="s-section">
	{#if data.rows.length}
		<TableWrap label="Manage Departments">
			<thead>
				<tr>
					<th scope="col">Department name</th><th scope="col" class="is-num">Users</th><th
						scope="col"
						class="s-actions"
					>
						<span class="s-sr">Action</span>
					</th>
				</tr>
			</thead>
			<tbody>
				{#each data.rows as r (r.id)}
					<tr>
						<td data-label="Department name">
							<b style="color:var(--text-strong);font-weight:550">{r.name}</b>
						</td>
						<td data-label="Users" class="is-num">{r.n}</td>
						<td data-label="Action" class="s-actions">
							<button
								class="s-btn s-btn--secondary s-btn--sm"
								type="button"
								onclick={() => edit(r)}
							>
								<Icon name="edit" />Edit
							</button>
						</td>
					</tr>
				{/each}
			</tbody>
		</TableWrap>
	{:else}
		<Empty ic="building" title="No departments yet" text="Add the first one above." />
	{/if}
</section>

<Dialog bind:this={dialog} id="edit-title" title="Edit department">
	{#if editing}
		{#key editing.id}
			<DialogForm action="?/edit" submit="Save">
				<input type="hidden" name="id" value={editing.id} />
				<Field id="editName" label="Department name">
					<input class="s-input" id="editName" name="name" maxlength="50" value={editing.name} />
				</Field>
				<fieldset style="border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:6px">
					<legend class="s-label" style="margin-bottom:6px">Users in this department</legend>
					<p class="s-muted" style="font-size:13px">
						Tick a user to put them in this department. A user from another department moves here.
					</p>
					<div class="s-checklist" role="group">
						{#each data.users as u (u.id)}
							<Check name="users" value={u.id} checked={u.depId === editing.id}>
								<span>
									{u.name}
									<span class="s-note">
										({u.role}{#if u.depId !== editing.id}, now in {depName(u.depId)}{/if})
									</span>
								</span>
							</Check>
						{/each}
					</div>
				</fieldset>
				<Field id="moveTo" label="Move the users that you untick to">
					<select class="s-select" id="moveTo" name="moveTo">
						<option value="">Choose a department</option>
						{#each data.rows.filter((r) => r.id !== editing?.id) as r (r.id)}<option value={r.id}>
								{r.name}
							</option>{/each}
					</select>
				</Field>
			</DialogForm>
		{/key}
	{/if}
</Dialog>
