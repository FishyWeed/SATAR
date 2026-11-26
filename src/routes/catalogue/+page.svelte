<script lang="ts">
	// The page has every tool and filters the list itself, so a change shows at once without a server load.
	import Banner from '#lib/Banner.svelte';
	import Empty from '#lib/Empty.svelte';
	import Field from '#lib/Field.svelte';
	import Icon from '#lib/Icon.svelte';
	import Msg from '#lib/Msg.svelte';
	import PageHead from '#lib/PageHead.svelte';
	import CategoryDialog from '#lib/catalogue/CategoryDialog.svelte';
	import CategoryTable from '#lib/catalogue/CategoryTable.svelte';
	import ToolTable from '#lib/catalogue/ToolTable.svelte';
	import type { Sort } from '#lib/catalogue/sort.ts';
	import { keepInUrl } from '#lib/live.ts';
	import { MSG } from '#lib/rules.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const canRequest = $derived(data.user?.role === 'Employee');
	const isAdmin = $derived(data.user?.role === 'Administrator');
	// The filters start from the URL and change as the user types or chooses; keepInUrl writes them back into the URL.
	let q = $derived(data.q),
		cat = $derived(data.cat),
		status = $derived(data.status);
	const filtered = $derived(!!(q || cat || status));
	const key = $derived(q.trim().toLowerCase());
	const tooLong = $derived(key.length > 50);
	const tools = $derived(
		tooLong
			? []
			: data.tools.filter(
					(t) =>
						(!key || t.name.toLowerCase().includes(key)) &&
						(!cat || (cat === 'none' ? !t.catIds.length : t.catIds.includes(Number(cat)))) &&
						(!status || t.status === status)
				)
	);
	const categories = $derived(
		tooLong ? [] : data.categories.filter((c) => !key || c.name.toLowerCase().includes(key))
	);
	$effect(() =>
		keepInUrl(
			data.view === 'categories'
				? { view: 'categories', q: q.trim() }
				: { q: q.trim(), cat, status }
		)
	);
	function read(e: Event) {
		const f = new FormData(e.currentTarget as HTMLFormElement);
		[q, cat, status] = ['q', 'cat', 'status'].map((k) => String(f.get(k) ?? ''));
	}
	const clear = (e: Event) => {
		e.preventDefault();
		q = cat = status = '';
	};

	let sort = $state<Sort>({ key: 'name', dir: 1 });
	let categoryDialog: CategoryDialog;
</script>

<PageHead
	title="Catalogue"
	desc="Check if a tool is approved before you use it. Approved tools show the most sensitive data you may use with them."
>
	{#if canRequest}<a class="s-btn s-btn--primary" href="/requests/new">
			<Icon name="plus" />Request a tool
		</a>{/if}
	{#if isAdmin}<button
			class="s-btn s-btn--primary"
			type="button"
			id="addCategory"
			onclick={() => categoryDialog.open({ id: 0, name: '' })}
		>
			<Icon name="plus" />Add category
		</button>{/if}
</PageHead>
<Msg {form} />
{#if tooLong}<Banner kind="error" title={MSG.keyword}><p>Use up to 50 characters.</p></Banner>{/if}

{#if isAdmin}
	<nav class="tabs" aria-label="Catalogue views">
		<a href="/catalogue" aria-current={data.view === 'tools' ? 'page' : undefined}>
			<Icon name="grid" />Tools
		</a>
		<a
			href="/catalogue?view=categories"
			aria-current={data.view === 'categories' ? 'page' : undefined}
		>
			<Icon name="tag" />Categories
		</a>
	</nav>
{/if}

<form
	oninput={read}
	onsubmit={(e) => e.preventDefault()}
	method="GET"
	class="s-filterbar"
	role="search"
	aria-label="Filter the catalogue"
	style="--_selects:{data.view === 'tools' ? 2 : 0}"
>
	{#if data.view === 'categories'}<input type="hidden" name="view" value="categories" />{/if}
	<Field id="q" label="Keyword">
		<input
			class="s-input"
			id="q"
			name="q"
			placeholder={data.view === 'tools' ? 'Tool name' : 'Category name'}
			value={q}
		/>
	</Field>
	{#if data.view === 'tools'}
		<Field id="cat" label="Category">
			<select class="s-select" id="cat" name="cat">
				<option value="">All categories</option>
				<option value="none" selected={cat === 'none'}>None</option>
				{#each data.allCategories as c (c.id)}<option value={c.id} selected={String(c.id) === cat}>
						{c.name}
					</option>{/each}
			</select>
		</Field>
		<Field id="status" label="Status">
			<select class="s-select" id="status" name="status">
				<option value="">All statuses</option>
				{#each data.statuses as s (s)}<option selected={s === status}>{s}</option>{/each}
			</select>
		</Field>
	{/if}
	<div class="s-btn-row">
		<button class="s-btn s-btn--secondary"><Icon name="filter" />Search</button>
		{#if filtered}<a
				class="s-btn s-btn--tertiary"
				onclick={clear}
				href={data.view === 'tools' ? '/catalogue' : '/catalogue?view=categories'}
			>
				Clear
			</a>{/if}
	</div>
</form>

<section class="s-section">
	{#if data.view === 'tools'}
		{#if tools.length}
			<div class="s-section__head">
				<p class="s-muted s-num">{tools.length} tool{tools.length === 1 ? '' : 's'}</p>
			</div>
			<ToolTable {tools} {canRequest} bind:sort />
		{:else if !tooLong}
			<Empty
				title={MSG.noTool}
				text="Try another keyword, category or status. If the tool is new, request it."
			>
				{#if canRequest}<a class="s-btn s-btn--secondary s-btn--sm" href="/requests/new">
						<Icon name="plus" />Request a tool
					</a>{/if}
			</Empty>
		{/if}
	{:else if categories.length}
		<CategoryTable {categories} onedit={(c) => categoryDialog.open(c)} />
	{:else if !tooLong}
		<Empty ic="tag" title="No category found" text="Try another keyword." />
	{/if}
</section>

<CategoryDialog bind:this={categoryDialog} tools={data.tools} categories={data.allCategories} />
