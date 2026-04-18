<script lang="ts">
	import Sidebar from '$lib/components/Sidebar.svelte';
	import Header from '$lib/components/Header.svelte';
	import Dashboard from '$lib/components/Dashboard.svelte';
	import Spreadsheet from '$lib/components/Spreadsheet.svelte';
	import QueryBuilder from '$lib/components/QueryBuilder.svelte';
	import Pipelines from '$lib/components/Pipelines.svelte';
	import DataLab from '$lib/components/DataLab.svelte';
	import Visualizations from '$lib/components/Visualizations.svelte';
	import SearchPanel from '$lib/components/SearchPanel.svelte';
	import CommandPalette from '$lib/components/CommandPalette.svelte';
	import { startMetricSimulation } from '$lib/stores.svelte';
	import { onMount } from 'svelte';

	let activeModule = $state('dashboard');
	let sidebarCollapsed = $state(false);
	let commandPaletteOpen = $state(false);

	onMount(() => {
		const stopMetrics = startMetricSimulation();
		const handleKeydown = (e: KeyboardEvent) => {
			if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
				e.preventDefault();
				commandPaletteOpen = !commandPaletteOpen;
			}
		};
		window.addEventListener('keydown', handleKeydown);
		return () => { stopMetrics(); window.removeEventListener('keydown', handleKeydown); };
	});
</script>

<div class="app-shell" class:sidebar-collapsed={sidebarCollapsed}>
	<Sidebar bind:activeModule bind:collapsed={sidebarCollapsed} />
	<div class="main-area">
		<Header {activeModule} bind:commandPaletteOpen />
		<main class="content grid-bg">
			{#if activeModule === 'dashboard'}
				<Dashboard onnavigate={(m) => activeModule = m} />
			{:else if activeModule === 'spreadsheet'}
				<Spreadsheet />
			{:else if activeModule === 'query'}
				<QueryBuilder />
			{:else if activeModule === 'pipelines'}
				<Pipelines />
			{:else if activeModule === 'datalab'}
				<DataLab />
			{:else if activeModule === 'visualizations'}
				<Visualizations />
			{:else if activeModule === 'search'}
				<SearchPanel />
			{/if}
		</main>
	</div>
	{#if commandPaletteOpen}
		<CommandPalette bind:open={commandPaletteOpen} onselect={(m) => { activeModule = m; commandPaletteOpen = false; }} />
	{/if}
</div>

<style>
	.app-shell {
		display: flex;
		height: 100vh;
		overflow: hidden;
		position: relative;
	}
	.main-area {
		flex: 1;
		display: flex;
		flex-direction: column;
		overflow: hidden;
		min-width: 0;
	}
	.content {
		flex: 1;
		overflow-y: auto;
		overflow-x: hidden;
		padding: 20px;
		position: relative;
	}
</style>
