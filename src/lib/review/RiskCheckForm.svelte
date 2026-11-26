<script lang="ts">
	import Field from '#lib/Field.svelte';
	import Icon from '#lib/Icon.svelte';
	import TextArea from '#lib/TextArea.svelte';

	type Values = Partial<
		Record<'risk' | 'dataClass' | 'conditions' | 'reviewDate' | 'decision' | 'reason', string>
	>;

	let {
		v,
		toolName,
		today,
		risks,
		dataClasses,
		decisions
	}: {
		v: Values;
		toolName: string;
		today: string;
		risks: readonly string[];
		dataClasses: readonly string[];
		decisions: readonly string[];
	} = $props();

	const CHOICE: Record<string, [string, string, string]> = {
		Approve: ['approve', 'check', ''],
		Reject: ['reject', 'x', ''],
		Ban: ['danger', 'ban', 'No one may use it']
	};

	// A ban needs a second confirmation, because no one in the organization may use the tool after it.
	function confirmBan(e: SubmitEvent) {
		const f = e.currentTarget as HTMLFormElement;
		if (new FormData(f).get('decision') !== 'Ban' || f.dataset.confirmed) return;
		e.preventDefault();
		window.SATAR.confirm({
			title: `Ban ${toolName}?`,
			body: 'No one in your organization may use this tool. You can change this later.',
			confirm: 'Ban tool'
		}).then((ok) => {
			if (ok) {
				f.dataset.confirmed = '1';
				f.requestSubmit();
			}
		});
	}
</script>

<form method="POST" class="s-card s-form" novalidate style="max-width:none" onsubmit={confirmBan}>
	<h2 class="s-section-title">Risk check</h2>
	<div class="s-grid-2" style="gap:20px">
		<Field id="risk" label="Risk level">
			<select class="s-select" id="risk" name="risk">
				<option value="">Choose</option>{#each risks as x (x)}<option selected={x === v.risk}>
						{x}
					</option>{/each}
			</select>
		</Field>
		<Field id="dataClass" label="Allowed data class">
			<select class="s-select" id="dataClass" name="dataClass">
				<option value="">Choose</option>{#each dataClasses as x (x)}<option
						selected={x === v.dataClass}
					>
						{x}
					</option>{/each}
			</select>
		</Field>
	</div>
	<TextArea
		id="conditions"
		label="Conditions of use"
		hint="Shown on the tool page. Short and clear."
		placeholder="For example, sign in with your work account only."
		value={v.conditions}
	/>
	<Field id="reviewDate" label="Next review date" hint="Usually 6 or 12 months from today.">
		<input
			class="s-input"
			type="date"
			id="reviewDate"
			name="reviewDate"
			min={today}
			value={v.reviewDate}
			aria-describedby="reviewDate-hint"
		/>
	</Field>
	<fieldset class="s-choices">
		<legend class="s-label">Decision</legend>
		{#each decisions as x (x)}
			<label class="s-choice s-choice--{CHOICE[x][0]}">
				<input type="radio" name="decision" value={x} checked={x === v.decision} /><span
					class="s-choice__icon"
				>
					<Icon name={CHOICE[x][1]} />
				</span><span class="s-choice__label">
					{x}{#if CHOICE[x][2]}<small>{CHOICE[x][2]}</small>{/if}
				</span>
			</label>
		{/each}
	</fieldset>
	<TextArea id="reason" label="Reason" hint="Goes into the audit log." value={v.reason} />
	<div class="s-form-actions">
		<button class="s-btn s-btn--primary">Save decision</button><a
			class="s-btn s-btn--secondary"
			href="/reviewer/queue"
		>
			Cancel
		</a>
	</div>
</form>
