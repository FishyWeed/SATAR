<script lang="ts">
	import Icon from '#lib/Icon.svelte';

	const ROLES = [
		['I', 'Employee', 'Checks the register and requests the tools they need.'],
		['II', 'Manager', 'Approves or rejects the requests of their department.'],
		['III', 'Reviewer', 'Checks the data risk, then approves, rejects or bans a tool.'],
		['IV', 'Administrator', 'Manages users, departments, the catalogue, the audit log and reports.']
	];
</script>

<section class="roles" id="roles" aria-labelledby="roles-title">
	<div class="wrap">
		<header class="section-head s-reveal">
			<p class="s-eyebrow">Roles</p>
			<h2 id="roles-title" class="display">A clear part <em>for everyone.</em></h2>
		</header>
		<ul class="role-grid">
			{#each ROLES as [n, title, text], i (title)}
				<li class="role s-reveal" style="--_d:{i * 80}ms">
					<span class="role__n">{n}</span>
					<h3>{title}</h3>
					<p>{text}</p>
				</li>
			{/each}
		</ul>
	</div>
</section>

<section class="trust" aria-label="Guidelines">
	<div class="wrap trust__inner s-reveal">
		<Icon name="shield-check" class="s-ic--lg" />
		<p>
			Designed with Malaysia's <strong>
				National Guidelines on AI Governance and Ethics (AIGE)
			</strong>
			and the <strong>Personal Data Protection Act 2010 (PDPA)</strong> in mind.
		</p>
	</div>
</section>
