<script lang="ts">
	// Add or edit a category: its name and its tools. A tool can be in many categories. id 0 adds a new category.
	import Check from '#lib/Check.svelte';
	import Dialog from '#lib/Dialog.svelte';
	import DialogForm from '#lib/DialogForm.svelte';
	import Field from '#lib/Field.svelte';

	type Named = { id: number; name: string };

	let { tools, categories }: { tools: (Named & { catIds: number[] })[]; categories: Named[] } =
		$props();
	let dialog: Dialog;
	let editing = $state<Named | null>(null);

	export function open(category: Named) {
		editing = category;
		dialog.open();
	}

	// The other categories of a tool, shown next to its tick box.
	const others = (catIds: number[], id: number) =>
		categories
			.filter((c) => c.id !== id && catIds.includes(c.id))
			.map((c) => c.name)
			.join(', ');
</script>

<Dialog
	bind:this={dialog}
	id="category-title"
	title={editing?.id ? 'Edit category' : 'Add category'}
>
	{#if editing}
		{#key editing.id}
			<DialogForm action={editing.id ? '?/edit' : '?/add'} submit={editing.id ? 'Save' : 'Confirm'}>
				{#if editing.id}<input type="hidden" name="id" value={editing.id} />{/if}
				<Field id="categoryName" label="Category name">
					<input
						class="s-input"
						id="categoryName"
						name="name"
						maxlength="50"
						placeholder="For example, Video"
						value={editing.name}
					/>
				</Field>
				<fieldset style="border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:6px">
					<legend class="s-label" style="margin-bottom:6px">Tools in this category</legend>
					<p class="s-muted" style="font-size:13px">
						A tool can be in many categories. A tool in no category shows "-".
					</p>
					<div class="s-checklist" role="group">
						{#each tools as t (t.id)}
							{@const also = others(t.catIds, editing.id)}
							<Check name="tools" value={t.id} checked={t.catIds.includes(editing.id)}>
								<span>
									{t.name}{#if also}<span class="s-note">
											({t.catIds.includes(editing.id) ? 'also in' : 'in'}
											{also})
										</span>{/if}
								</span>
							</Check>
						{/each}
					</div>
				</fieldset>
			</DialogForm>
		{/key}
	{/if}
</Dialog>
