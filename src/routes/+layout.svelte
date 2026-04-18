<script lang="ts">
	import '../app.css';
	let { children } = $props();
</script>

<svelte:head>
	<title>NexusGrid — Collaborative Intelligence Platform</title>
	<meta name="description" content="Real-time collaborative data analysis, visualization, and intelligent insights platform" />
</svelte:head>

<div class="noise-overlay"></div>

{@render children()}
