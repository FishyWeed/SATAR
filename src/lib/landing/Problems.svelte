<script lang="ts">
	import Icon from '#lib/Icon.svelte';

	const PROBLEMS = [
		[
			'eye-off',
			'No visibility of AI tools',
			'Nobody knows which AI tools are in use, by whom, or for what work.'
		],
		[
			'leak',
			'Leaks of confidential data',
			'Contracts, payroll and customer details get pasted into tools that no one has checked.'
		],
		[
			'file-x',
			'No evidence for audits',
			'When auditors or clients ask, there is no record of what was allowed, and why.'
		]
	];
</script>

<section class="problem" id="problem" aria-labelledby="problem-title">
	<svg class="orbit" data-speed="-0.06" aria-hidden="true" viewBox="0 0 800 800">
		<g fill="none" stroke="currentColor">
			<circle cx="400" cy="400" r="390" stroke-opacity=".08" />
			<circle cx="400" cy="400" r="300" stroke-opacity=".12" />
			<circle cx="400" cy="400" r="200" stroke-opacity=".16" stroke-dasharray="2 8" />
			<circle cx="400" cy="400" r="110" stroke-opacity=".22" />
			<circle cx="400" cy="400" r="34" stroke-opacity=".5" />
			<path d="M400 0v800M0 400h800" stroke-opacity=".06" />
		</g>
		<circle cx="400" cy="400" r="6" fill="currentColor" />
	</svg>
	<div class="wrap">
		<header class="section-head s-reveal">
			<p class="s-eyebrow">Shadow AI</p>
			<h2 id="problem-title" class="display">Shadow AI is the AI <em>you cannot see.</em></h2>
			<p class="lede">
				Staff already use AI tools to write, translate and summarise. Most of it happens out of
				sight, with company data.
			</p>
		</header>
		<ol class="problems">
			{#each PROBLEMS as [icon, title, text], i (title)}
				<li class="problem-card s-reveal" style="--_d:{i * 120}ms">
					<span class="num">0{i + 1}</span>
					<span class="problem-card__icon"><Icon name={icon} class="s-ic--lg" /></span>
					<h3>{title}</h3>
					<p>{text}</p>
				</li>
			{/each}
		</ol>
	</div>
</section>
