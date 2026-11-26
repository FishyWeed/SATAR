<script lang="ts">
	import Icon from '#lib/Icon.svelte';

	const STEPS = [
		[
			'user',
			'Step 1 · Employee',
			'Requests a tool',
			'Searches the register first. If the tool is new, says what it is, why it is needed and which data it will touch.'
		],
		[
			'users',
			'Step 2 · Manager',
			'Checks the need',
			'Approves or rejects the request for the department, with a short reason the employee can read.'
		],
		[
			'shield-check',
			'Step 3 · Reviewer',
			'Checks the risk',
			'Sets the risk level and the most sensitive data allowed, then approves, rejects or bans the tool.'
		]
	];
</script>

<section class="how" id="how" aria-labelledby="how-title">
	<div class="how__beam" aria-hidden="true"></div>
	<div class="wrap">
		<header class="section-head s-reveal">
			<p class="s-eyebrow">How it works</p>
			<h2 id="how-title" class="display">Three people. <em>One clear decision.</em></h2>
			<p class="lede">Every new tool passes two checks before anyone uses it at work.</p>
		</header>
		<div class="flow" id="flow">
			<div class="flow__line" aria-hidden="true"><i id="flowFill"></i></div>
			<ol class="flow__steps">
				{#each STEPS as [icon, step, title, text], i (step)}
					<li class="flow-step s-reveal" style="--_d:{i * 140}ms">
						<span class="flow-step__node" aria-hidden="true">
							<Icon name={icon} class="s-ic--lg" />
						</span>
						<span class="num">{step}</span>
						<h3>{title}</h3>
						<p>{text}</p>
					</li>
				{/each}
			</ol>
			<p class="flow__end s-reveal">
				<Icon name="history" />Every decision goes into the audit log.
			</p>
		</div>
	</div>
</section>
