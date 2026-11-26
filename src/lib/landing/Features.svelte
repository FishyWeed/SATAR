<script lang="ts">
	import Icon from '#lib/Icon.svelte';

	const FEATURES = [
		[
			'moss',
			'register',
			'AI tool register',
			'One list of every tool, with its status, risk level and conditions of use.'
		],
		[
			'lumen',
			'workflow',
			'Two-step approval',
			'The Manager checks the business need. The Reviewer checks the data risk.'
		],
		[
			'dusk',
			'layers',
			'Data class limits',
			'Each tool shows the most sensitive data it may touch: Public, Internal, Confidential or Restricted.'
		],
		[
			'teal',
			'calendar',
			'Review dates',
			'Approvals expire. Overdue tools come back to the Reviewer for a fresh check.'
		],
		[
			'heather',
			'history',
			'Audit log',
			'Who decided what, when and why. Kept for compliance, never edited.'
		],
		[
			'ember',
			'printer',
			'Reports',
			'Print the register, overdue reviews, the audit log or a summary by department.'
		]
	];
</script>

<section class="features" id="features" aria-labelledby="features-title">
	<img
		class="features__bg"
		data-speed="-0.08"
		src="/img/forest-mid-sm.webp"
		alt=""
		aria-hidden="true"
	/>
	<div class="wrap">
		<header class="section-head s-reveal">
			<p class="s-eyebrow">Features</p>
			<h2 id="features-title" class="display">Everything a register <em>should keep.</em></h2>
		</header>
		<ul class="glow-grid">
			{#each FEATURES as [colour, icon, title, text], i (title)}
				<li class="s-glowline s-reveal" style="--_d:{(i % 3) * 90}ms">
					<article class="s-glowcard s-glowcard--{colour}">
						<div class="s-glowcard__inner">
							<span class="s-glowcard__icon" aria-hidden="true"><Icon name={icon} /></span>
							<h3 class="s-glowcard__title">{title}</h3>
							<p class="s-glowcard__text">{text}</p>
							<span class="s-glowcard__dust" aria-hidden="true"></span>
						</div>
					</article>
				</li>
			{/each}
		</ul>
	</div>
</section>
