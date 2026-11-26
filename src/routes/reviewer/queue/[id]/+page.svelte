<script lang="ts">
	import Msg from '#lib/Msg.svelte';
	import PageHead from '#lib/PageHead.svelte';
	import RiskCheckForm from '#lib/review/RiskCheckForm.svelte';
	import { fmtDate } from '#lib/rules.ts';
	import Badge from '#lib/Badge.svelte';
	import Icon from '#lib/Icon.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(data.tool),
		r = $derived(data.request);
	// After an error, keep what the Reviewer typed; otherwise start from the tool's current values.
	const v = $derived(
		form && 'error' in form
			? form
			: {
					risk: t.tol_risk ?? '',
					dataClass: t.tol_data_class ?? r.req_data_class,
					conditions: t.tol_conditions ?? '',
					reviewDate: '',
					decision: 'Approve',
					reason: ''
				}
	);
</script>

<PageHead
	title="Risk Check"
	desc="{t.tol_name} for {data.department}"
	back={['/reviewer/queue', 'Back to the queue']}
/>
<Msg {form} />
<div class="review-grid">
	<div class="s-stack" style="--_gap:24px">
		<div class="s-card">
			<h2 class="s-section-title" style="margin-bottom:12px">Tool</h2>
			<dl class="s-dl">
				<div>
					<dt>Tool</dt>
					<dd><a href="/catalogue/{t.tol_id}">{t.tol_name}</a></dd>
				</div>
				<div>
					<dt>Vendor</dt>
					<dd>{t.tol_vendor}</dd>
				</div>
				<div>
					<dt>Website</dt>
					<dd>
						<a class="s-link" href={t.tol_url} rel="noopener noreferrer" target="_blank">
							{t.tol_url.replace(/^https?:\/\//, '')}
						</a>
					</dd>
				</div>
				<div>
					<dt>Tool status</dt>
					<dd>
						<Badge kind={t.tol_status} />{t.tol_review_date
							? ` review date ${fmtDate(t.tol_review_date)}`
							: ''}
					</dd>
				</div>
			</dl>
		</div>
		<div class="s-card">
			<h2 class="s-section-title" style="margin-bottom:12px">Request</h2>
			<dl class="s-dl">
				<div>
					<dt>Requested by</dt>
					<dd>{data.employee} · {data.department}</dd>
				</div>
				<div>
					<dt>Purpose</dt>
					<dd>{r.req_purpose}</dd>
				</div>
				<div>
					<dt>Data class asked for</dt>
					<dd><Badge kind={r.req_data_class} /></dd>
				</div>
				<div>
					<dt>Manager note</dt>
					<dd>{r.req_mgr_note ?? '-'}</dd>
				</div>
			</dl>
		</div>
	</div>
	{#if data.canDecide}
		<RiskCheckForm
			{v}
			toolName={t.tol_name}
			today={data.today}
			risks={data.risks}
			dataClasses={data.dataClasses}
			decisions={data.decisions}
		/>
	{:else}
		<div class="s-card s-stack">
			<h2 class="s-section-title">Decision made</h2>
			<dl class="s-dl">
				<div>
					<dt>Request status</dt>
					<dd><Badge kind={r.req_status} /></dd>
				</div>
				<div>
					<dt>Reviewer note</dt>
					<dd>{r.req_rev_note ?? '-'}</dd>
				</div>
			</dl>
			<div>
				<a class="s-btn s-btn--secondary" href="/reviewer/queue">
					<Icon name="arrow-left" />Back to the queue
				</a>
			</div>
		</div>
	{/if}
</div>
