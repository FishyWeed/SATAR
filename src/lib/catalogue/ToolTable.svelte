<script lang="ts">
	import Badge from '#lib/Badge.svelte';
	import Icon from '#lib/Icon.svelte';
	import TableWrap from '#lib/TableWrap.svelte';
	import { isRequestable, type ToolStatus } from '#lib/rules.ts';
	import { COLUMNS, nextSort, sortRows, type Sort } from './sort.ts';

	type Tool = {
		id: number;
		name: string;
		vendor: string;
		categories: string;
		status: ToolStatus;
		risk: string | null;
		dataClass: string | null;
	};

	let {
		tools,
		canRequest,
		sort = $bindable()
	}: { tools: Tool[]; canRequest: boolean; sort: Sort } = $props();
	const sorted = $derived(sortRows(tools, sort));
	const ariaSort = (key: string) =>
		sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined;
</script>

<TableWrap label="AI tools" md>
	<thead>
		<tr>
			{#each COLUMNS as [key, label] (key)}
				<th scope="col" aria-sort={ariaSort(key)}>
					<button class="th-sort" type="button" onclick={() => (sort = nextSort(sort, key))}>
						{label}<Icon
							name={sort.key === key && sort.dir === -1 ? 'chevron-down' : 'chevron-up'}
							class="s-ic--xs"
						/>
					</button>
				</th>
			{/each}
			<th scope="col" class="s-actions"><span class="s-sr">Action</span></th>
		</tr>
	</thead>
	<tbody>
		{#each sorted as t (t.id)}
			<tr>
				<td data-label="Tool">
					<a href="/catalogue/{t.id}">{t.name}</a><span class="s-sub">{t.vendor}</span>
				</td>
				<td data-label="Categories">{t.categories}</td>
				<td data-label="Status"><Badge kind={t.status} /></td>
				<td data-label="Risk"><Badge kind={t.risk} /></td>
				<td data-label="Data class"><Badge kind={t.dataClass} /></td>
				<td data-label="Action" class="s-actions">
					<a class="s-btn s-btn--secondary s-btn--sm" href="/catalogue/{t.id}">View</a>
					{#if canRequest && isRequestable(t.status)}<a
							class="s-btn s-btn--primary s-btn--sm"
							href="/requests/new?tool={t.id}"
						>
							Request
						</a>{/if}
				</td>
			</tr>
		{/each}
	</tbody>
</TableWrap>
