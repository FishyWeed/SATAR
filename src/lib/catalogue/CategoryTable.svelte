<script lang="ts">
	import Icon from '#lib/Icon.svelte';
	import TableWrap from '#lib/TableWrap.svelte';

	type Category = { id: number; name: string; n: number };

	let { categories, onedit }: { categories: Category[]; onedit: (c: Category) => void } = $props();
</script>

<TableWrap label="Categories">
	<thead>
		<tr>
			<th scope="col">Category</th><th scope="col" class="is-num">Tools</th><th
				scope="col"
				class="s-actions"
			>
				<span class="s-sr">Action</span>
			</th>
		</tr>
	</thead>
	<tbody>
		{#each categories as c (c.id)}
			<tr>
				<td data-label="Category"><a href="/catalogue?cat={c.id}">{c.name}</a></td><td
					data-label="Tools"
					class="is-num"
				>
					{c.n}
				</td>
				<td data-label="Action" class="s-actions">
					<button class="s-btn s-btn--secondary s-btn--sm" type="button" onclick={() => onedit(c)}>
						<Icon name="edit" />Edit
					</button>
				</td>
			</tr>
		{/each}
	</tbody>
</TableWrap>
