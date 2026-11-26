<script lang="ts">
	let {
		id,
		label,
		hint,
		value = '',
		placeholder
	}: { id: string; label: string; hint: string; value?: string; placeholder?: string } = $props();
</script>

<div class="s-field" data-counter>
	<label class="s-label" for={id}>{label}</label>
	<textarea
		class="s-textarea"
		{id}
		name={id}
		rows="3"
		maxlength="500"
		{placeholder}
		aria-describedby="{id}-hint">{value}</textarea
	>
	<div class="s-field-foot">
		<p class="s-hint" id="{id}-hint">{hint}</p>
		<span class="s-count" aria-live="polite"></span>
	</div>
</div>
