<script lang="ts">
	let query = $state('');
	let results = $state<Array<{ id: string; type: string; title: string; desc: string; score: number; highlights: string[] }>>([]);
	let isSearching = $state(false);
	let searchTime = $state(0);
	let facets = $state<Record<string, number>>({});
	let activeFilter = $state('all');
	let suggestions = $state<string[]>(['revenue by region', 'top customers Q4', 'pipeline failures', 'sensor anomalies', 'product margin analysis']);

	const sampleResults = [
		{ id: '1', type: 'dataset', title: 'sales_2024_q4.csv', desc: 'Quarterly revenue data with 1.2M rows across 5 regions', score: 0.98, highlights: ['revenue', 'Q4 2024'] },
		{ id: '2', type: 'query', title: 'Revenue by Region (Grouped)', desc: 'SELECT region, SUM(revenue) FROM sales GROUP BY region', score: 0.94, highlights: ['revenue', 'region'] },
		{ id: '3', type: 'workflow', title: 'Q4 Revenue ETL Pipeline', desc: 'Import, validate, transform quarterly revenue data', score: 0.91, highlights: ['revenue', 'ETL'] },
		{ id: '4', type: 'dataset', title: 'customer_segments.json', desc: 'Customer segmentation data with lifetime values', score: 0.87, highlights: ['customer', 'segments'] },
		{ id: '5', type: 'cell', title: 'Cell G7: Total Revenue (Alpha)', desc: 'Spreadsheet cell containing $247,832 total revenue for Alpha Platform', score: 0.84, highlights: ['revenue', 'Alpha'] },
		{ id: '6', type: 'query', title: 'Profit Margin Analysis', desc: 'SELECT product, AVG(profit/revenue) as margin FROM sales GROUP BY product', score: 0.81, highlights: ['profit', 'margin'] },
		{ id: '7', type: 'dataset', title: 'sensor_telemetry.parquet', desc: 'IoT sensor readings with 5.8M time-series data points', score: 0.78, highlights: ['sensor', 'telemetry'] },
		{ id: '8', type: 'workflow', title: 'Real-Time Sensor Ingest', desc: 'Stream IoT sensor data to QuestDB time-series database', score: 0.74, highlights: ['sensor', 'ingest'] },
	];

	async function search() {
		if (!query.trim()) { results = []; return; }
		isSearching = true;
		const t0 = performance.now();
		await new Promise(r => setTimeout(r, 40 + Math.random() * 60));
		const q = query.toLowerCase();
		results = sampleResults
			.filter(r => r.title.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q) || r.highlights.some(h => h.toLowerCase().includes(q)))
			.map(r => ({ ...r, score: Math.round((r.score - Math.random() * 0.1) * 100) / 100 }));
		if (results.length === 0) {
			results = sampleResults.slice(0, 3).map(r => ({ ...r, score: Math.round(Math.random() * 50 + 30) / 100 }));
		}
		if (activeFilter !== 'all') {
			results = results.filter(r => r.type === activeFilter);
		}
		facets = { all: sampleResults.length, dataset: 3, query: 2, workflow: 2, cell: 1 };
		searchTime = Math.round((performance.now() - t0) * 10) / 10;
		isSearching = false;
	}

	const typeIcons: Record<string, string> = { dataset: '📄', query: '⧉', workflow: '⟐', cell: '⊟' };
	const typeColors: Record<string, string> = { dataset: 'badge-cyan', query: 'badge-accent', workflow: 'badge-emerald', cell: 'badge-amber' };

	function handleInput() {
		search();
	}
</script>

<div class="search-panel animate-in">
	<div class="search-hero">
		<h2>Intelligent Search</h2>
		<p class="search-subtitle">Natural language queries across all datasets, queries, and workflows</p>
		<div class="search-input-wrap">
			<span class="search-icon-lg">⊙</span>
			<!-- svelte-ignore a11y_autofocus -->
			<input
				class="search-input"
				placeholder="Search datasets, queries, workflows…"
				bind:value={query}
				oninput={handleInput}
				autofocus
			/>
			{#if isSearching}
				<div class="search-spinner"></div>
			{/if}
		</div>
		{#if !query}
			<div class="suggestions">
				<span class="sug-label">Try:</span>
				{#each suggestions as sug}
					<button class="sug-chip" onclick={() => { query = sug; search(); }}>{sug}</button>
				{/each}
			</div>
		{/if}
	</div>

	{#if results.length > 0}
		<div class="search-results-area">
			<div class="results-meta-bar">
				<span class="results-count">{results.length} results in {searchTime}ms</span>
				<div class="facet-chips">
					{#each Object.entries(facets) as [key, count]}
						<button class="facet-chip" class:active={activeFilter === key} onclick={() => { activeFilter = key; search(); }}>
							{key} <span class="facet-count">{count}</span>
						</button>
					{/each}
				</div>
			</div>
			<div class="results-list">
				{#each results as result, i}
					<div class="result-card card" style="animation-delay: {i * 50}ms">
						<div class="result-header">
							<span class="result-type-icon">{typeIcons[result.type] ?? '◈'}</span>
							<span class="result-title">{result.title}</span>
							<span class="badge {typeColors[result.type] ?? 'badge-accent'}">{result.type}</span>
							<span class="result-score mono">{(result.score * 100).toFixed(0)}%</span>
						</div>
						<p class="result-desc">{result.desc}</p>
						<div class="result-highlights">
							{#each result.highlights as hl}
								<span class="hl-tag">{hl}</span>
							{/each}
						</div>
					</div>
				{/each}
			</div>
		</div>
	{:else if query && !isSearching}
		<div class="no-results">
			<span class="no-icon">⊙</span>
			<span>No results found for "{query}"</span>
		</div>
	{/if}
</div>

<style>
	.search-panel { display: flex; flex-direction: column; gap: 24px; max-width: 900px; margin: 0 auto; width: 100%; }

	.search-hero { text-align: center; padding: 20px 0 0; }
	.search-hero h2 { font-size: 1.6rem; font-weight: 800; margin-bottom: 6px; }
	.search-subtitle { color: var(--nx-text-secondary); font-size: 0.9rem; margin-bottom: 20px; }

	.search-input-wrap {
		display: flex; align-items: center; gap: 12px;
		background: var(--nx-bg-elevated); border: 1px solid var(--nx-border);
		border-radius: var(--nx-radius-xl); padding: 14px 20px;
		transition: all var(--nx-duration-fast) var(--nx-ease);
		max-width: 640px; margin: 0 auto;
	}
	.search-input-wrap:focus-within { border-color: var(--nx-accent); box-shadow: 0 0 0 4px var(--nx-accent-muted), var(--nx-shadow-glow); }
	.search-icon-lg { font-size: 1.3rem; color: var(--nx-text-muted); }
	.search-input {
		flex: 1; background: transparent; border: none; outline: none;
		color: var(--nx-text-primary); font-size: 1rem; font-family: var(--nx-font-sans);
	}
	.search-input::placeholder { color: var(--nx-text-muted); }
	.search-spinner {
		width: 18px; height: 18px; border: 2px solid var(--nx-border);
		border-top-color: var(--nx-accent); border-radius: 50%; animation: spin 0.6s linear infinite;
	}

	.suggestions { display: flex; align-items: center; gap: 8px; margin-top: 14px; justify-content: center; flex-wrap: wrap; }
	.sug-label { font-size: 0.78rem; color: var(--nx-text-muted); }
	.sug-chip {
		padding: 5px 12px; border-radius: var(--nx-radius-full);
		background: var(--nx-bg-surface); border: 1px solid var(--nx-border);
		color: var(--nx-text-secondary); font-size: 0.78rem; font-family: var(--nx-font-sans);
		cursor: pointer; transition: all var(--nx-duration-fast) var(--nx-ease);
	}
	.sug-chip:hover { border-color: var(--nx-accent); color: var(--nx-accent); background: var(--nx-accent-muted); }

	.results-meta-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
	.results-count { font-size: 0.82rem; color: var(--nx-text-secondary); font-family: var(--nx-font-mono); }
	.facet-chips { display: flex; gap: 4px; }
	.facet-chip {
		padding: 4px 10px; border-radius: var(--nx-radius-full);
		background: var(--nx-bg-surface); border: 1px solid var(--nx-border);
		color: var(--nx-text-secondary); font-size: 0.72rem; font-family: var(--nx-font-sans);
		cursor: pointer; transition: all var(--nx-duration-fast) var(--nx-ease); text-transform: capitalize;
	}
	.facet-chip.active { background: var(--nx-accent-muted); border-color: var(--nx-accent); color: var(--nx-accent-hover); }
	.facet-count { font-family: var(--nx-font-mono); opacity: 0.6; }

	.results-list { display: flex; flex-direction: column; gap: 10px; }
	.result-card { padding: 16px; animation: fadeIn 0.3s var(--nx-ease) forwards; opacity: 0; }
	.result-header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
	.result-type-icon { font-size: 1.1rem; }
	.result-title { font-weight: 600; font-size: 0.9rem; flex: 1; }
	.result-score { font-size: 0.72rem; color: var(--nx-emerald); }
	.result-desc { font-size: 0.82rem; color: var(--nx-text-secondary); margin-bottom: 8px; }
	.result-highlights { display: flex; gap: 6px; }
	.hl-tag {
		padding: 2px 8px; font-size: 0.68rem;
		background: var(--nx-accent-muted); color: var(--nx-accent);
		border-radius: var(--nx-radius-full);
	}
	.mono { font-family: var(--nx-font-mono); }

	.no-results {
		display: flex; flex-direction: column; align-items: center; justify-content: center;
		gap: 12px; padding: 60px 0; color: var(--nx-text-muted);
	}
	.no-icon { font-size: 3rem; opacity: 0.3; }
</style>
