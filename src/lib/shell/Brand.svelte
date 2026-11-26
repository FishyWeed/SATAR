<script lang="ts">
	let { mark }: { mark: string } = $props();
</script>

<a class="s-brand" href="/" aria-label="SATAR home" data-sveltekit-reload>
	<img src={mark} alt="" style="height:22px" /><span class="s-brand__word">SATAR</span>
</a>
