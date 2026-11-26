<script lang="ts">
	import PageHead from '#lib/PageHead.svelte';
	import { fmtDate } from '#lib/rules.ts';
	import Badge from '#lib/Badge.svelte';
	import Icon from '#lib/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const r = $derived(data.request);
	// The text and state of the Manager, Reviewer and Decision steps for each status.
	// A rejection with no Reviewer note came from the Manager.
	type Step = [text: string, state: string];
	const NOT_REACHED: Step = ['Not reached', ''];
	const STEPS: Record<string, Step[]> = {
		'Pending Manager': [['Waiting', 'current'], NOT_REACHED, NOT_REACHED],
		'Pending Reviewer': [['Approved', 'done'], ['Checking the risk', 'current'], NOT_REACHED],
		Approved: [
			['Approved', 'done'],
			['Approved', 'done'],
			['Approved', 'done']
		],
		'Rejected by Manager': [['Rejected', 'rejected'], NOT_REACHED, ['Rejected', 'rejected']],
		Rejected: [
			['Approved', 'done'],
			['Rejected', 'rejected'],
			['Rejected', 'rejected']
		]
	};
	const steps = $derived.by(() => {
		const byManager = r.req_status === 'Rejected' && !r.req_rev_note;
		const [manager, reviewer, decision] = STEPS[byManager ? 'Rejected by Manager' : r.req_status];
		return [
			['Submitted', fmtDate(r.req_date), 'done'],
			['Manager', ...manager],
			['Reviewer', ...reviewer],
			['Decision', ...decision]
		];
	});
	const SR: Record<string, string> = {
		done: 'done',
		current: 'current step',
		rejected: 'rejected',
		'': 'not reached'
	};
</script>

<PageHead
	title="Request Details"
	desc="{data.tool.tol_name} · submitted on {fmtDate(r.req_date)}"
	back={['/requests', 'Back']}
/>
<div class="s-card" style="margin-bottom:24px">
	<ol class="s-steps steps" aria-label="Request progress">
		{#each steps as [label, meta, st], i (label)}
			<li
				class="s-step"
				class:is-done={st === 'done'}
				class:is-current={st === 'current'}
				class:is-rejected={st === 'rejected'}
				aria-current={st === 'current' ? 'step' : undefined}
			>
				<span class="s-step__dot">
					{#if st === 'done'}<Icon name="check" class="s-ic--xs" />{:else if st === 'rejected'}<Icon
							name="x"
							class="s-ic--xs"
						/>{:else}{i + 1}{/if}
				</span>
				<span class="s-step__body">
					<span class="s-step__label">{label}<span class="s-sr">, {SR[st]}</span></span><span
						class="s-step__meta"
					>
						{meta}
					</span>
				</span>
			</li>
		{/each}
	</ol>
</div>
<div class="s-card">
	<dl class="s-dl">
		<div>
			<dt>Tool</dt>
			<dd><a href="/catalogue/{data.tool.tol_id}">{data.tool.tol_name}</a></dd>
		</div>
		<div>
			<dt>Purpose</dt>
			<dd>{r.req_purpose}</dd>
		</div>
		<div>
			<dt>Data class</dt>
			<dd><Badge kind={r.req_data_class} /></dd>
		</div>
		<div>
			<dt>Date</dt>
			<dd>{fmtDate(r.req_date)}</dd>
		</div>
		<div>
			<dt>Status</dt>
			<dd><Badge kind={r.req_status} /></dd>
		</div>
		<div>
			<dt>Manager note</dt>
			<dd>
				{#if r.req_mgr_note}{r.req_mgr_note}{:else}<span class="s-muted">None yet</span>{/if}
			</dd>
		</div>
		<div>
			<dt>Reviewer note</dt>
			<dd>
				{#if r.req_rev_note}{r.req_rev_note}{:else}<span class="s-muted">None yet</span>{/if}
			</dd>
		</div>
	</dl>
</div>
