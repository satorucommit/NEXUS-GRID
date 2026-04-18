<script lang="ts">
	import { DataEngine } from '$lib/data-engine';
	import type { DataRow } from '$lib/data-engine';

	let engine = new DataEngine();
	let headers = $state<string[]>([]);
	let data = $state<DataRow[]>([]);
	let filteredData = $state<DataRow[]>([]);
	let stats = $state<Record<string, number>>({});
	let regressionResult = $state<{ slope: number; intercept: number; rSquared: number } | null>(null);
	let clusterResult = $state<{ centroids: number[][]; assignments: number[]; iterations: number } | null>(null);
	let activeTab = $state<'data' | 'stats' | 'regression' | 'clustering'>('data');
	let isLoaded = $state(false);
	let rowCount = $state(5000);
	let filterCol = $state('');
	let filterOp = $state<'gt' | 'lt' | 'eq' | 'contains'>('gt');
	let filterVal = $state('');
	let regXCol = $state('revenue');
	let regYCol = $state('profit');
	let clusterCols = $state<string[]>(['revenue', 'profit']);
	let clusterK = $state(3);
	let processingTime = $state(0);

	function loadSampleData() {
		const t0 = performance.now();
		const sample = DataEngine.generateSampleData(rowCount);
		headers = sample.headers;
		data = sample.rows;
		engine.load(data);
		filteredData = data;
		isLoaded = true;
		processingTime = Math.round((performance.now() - t0) * 100) / 100;
		computeStats();
	}

	function handleFileUpload(e: Event) {
		const file = (e.target as HTMLInputElement).files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			const t0 = performance.now();
			const result = DataEngine.parseCSV(reader.result as string);
			headers = result.headers;
			data = result.rows;
			engine.load(data);
			filteredData = data;
			isLoaded = true;
			processingTime = Math.round((performance.now() - t0) * 100) / 100;
			computeStats();
		};
		reader.readAsText(file);
	}

	function applyFilter() {
		if (!filterCol || !filterVal) { filteredData = data; return; }
		const t0 = performance.now();
		filteredData = engine.filter([{ column: filterCol, operator: filterOp, value: filterOp === 'gt' || filterOp === 'lt' ? Number(filterVal) : filterVal }]);
		processingTime = Math.round((performance.now() - t0) * 100) / 100;
	}

	function computeStats() {
		const numCols = headers.filter(h => typeof data[0]?.[h] === 'number');
		stats = engine.aggregate(filteredData, numCols.map(c => ({ column: c, fn: 'avg', alias: `avg_${c}` })));
		const mins = engine.aggregate(filteredData, numCols.map(c => ({ column: c, fn: 'min', alias: `min_${c}` })));
		const maxs = engine.aggregate(filteredData, numCols.map(c => ({ column: c, fn: 'max', alias: `max_${c}` })));
		const stds = engine.aggregate(filteredData, numCols.map(c => ({ column: c, fn: 'stddev', alias: `std_${c}` })));
		stats = { ...stats, ...mins, ...maxs, ...stds };
	}

	function runRegression() {
		const t0 = performance.now();
		const result = engine.linearRegression(regXCol, regYCol, filteredData);
		regressionResult = { slope: result.slope, intercept: result.intercept, rSquared: result.rSquared };
		processingTime = Math.round((performance.now() - t0) * 100) / 100;
	}

	function runClustering() {
		const t0 = performance.now();
		clusterResult = engine.kMeansClustering(clusterCols, clusterK, 100, filteredData);
		processingTime = Math.round((performance.now() - t0) * 100) / 100;
	}

	const numericHeaders = $derived(headers.filter(h => data.length > 0 && typeof data[0][h] === 'number'));
</script>

<div class="datalab animate-in">
	{#if !isLoaded}
		<div class="upload-zone">
			<div class="upload-card card">
				<span class="upload-icon">⬡</span>
				<h2>Data Lab</h2>
				<p>Browser-powered data science — no server required</p>
				<div class="upload-actions">
					<label class="btn btn-primary upload-btn">
						📁 Upload CSV
						<input type="file" accept=".csv" onchange={handleFileUpload} hidden />
					</label>
					<div class="upload-divider"><span>or</span></div>
					<div class="sample-gen">
						<label class="qb-label" for="sample-row-count">Generate sample dataset</label>
						<div class="gen-row">
							<input id="sample-row-count" type="number" class="input" bind:value={rowCount} min="100" max="100000" />
							<span class="gen-suffix">rows</span>
							<button class="btn btn-secondary" onclick={loadSampleData}>Generate</button>
						</div>
					</div>
				</div>
				<div class="upload-features">
					<div class="feature-item"><span class="fi-icon">🔬</span><span>Statistical Analysis</span></div>
					<div class="feature-item"><span class="fi-icon">📈</span><span>Linear Regression</span></div>
					<div class="feature-item"><span class="fi-icon">🎯</span><span>K-Means Clustering</span></div>
					<div class="feature-item"><span class="fi-icon">⚡</span><span>In-Browser Processing</span></div>
				</div>
			</div>
		</div>
	{:else}
		<div class="lab-layout">
			<div class="lab-toolbar">
				<div class="toolbar-left">
					<span class="data-info">{filteredData.length.toLocaleString()} / {data.length.toLocaleString()} rows</span>
					<span class="badge badge-cyan">{processingTime}ms</span>
					<span class="badge badge-accent">{headers.length} columns</span>
				</div>
				<div class="tab-bar">
					{#each [['data', '📊 Data'], ['stats', '📐 Statistics'], ['regression', '📈 Regression'], ['clustering', '🎯 Clustering']] as [id, label]}
						<button class="tab-btn" class:active={activeTab === id} onclick={() => activeTab = id as typeof activeTab}>{label}</button>
					{/each}
				</div>
			</div>

			<!-- Filter Bar -->
			<div class="filter-bar">
				<select class="input" style="max-width:150px" bind:value={filterCol}>
					<option value="">Filter column…</option>
					{#each headers as h}<option value={h}>{h}</option>{/each}
				</select>
				<select class="input" style="max-width:100px" bind:value={filterOp}>
					<option value="gt">{'>'}</option>
					<option value="lt">{'<'}</option>
					<option value="eq">=</option>
					<option value="contains">contains</option>
				</select>
				<input class="input" style="max-width:160px" placeholder="Value" bind:value={filterVal} />
				<button class="btn btn-secondary btn-sm" onclick={applyFilter}>Apply</button>
				<button class="btn btn-ghost btn-sm" onclick={() => { filterCol = ''; filterVal = ''; filteredData = data; }}>Clear</button>
			</div>

			<!-- Tab Content -->
			{#if activeTab === 'data'}
				<div class="data-table-wrap">
					<table class="data-table">
						<thead><tr>{#each headers as h}<th>{h}</th>{/each}</tr></thead>
						<tbody>
							{#each filteredData.slice(0, 100) as row}
								<tr>
									{#each headers as h}
										<td class:number={typeof row[h] === 'number'}>{row[h] != null ? (typeof row[h] === 'number' ? (row[h] as number).toLocaleString() : row[h]) : '—'}</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
					{#if filteredData.length > 100}
						<div class="truncation-notice">Showing 100 of {filteredData.length.toLocaleString()} rows</div>
					{/if}
				</div>
			{:else if activeTab === 'stats'}
				<div class="stats-grid">
					{#each numericHeaders as col}
						<div class="stat-panel card">
							<h4 class="sp-title">{col}</h4>
							<div class="sp-row"><span>Mean</span><span class="mono">{(stats[`avg_${col}`] ?? 0).toLocaleString(undefined, {maximumFractionDigits: 2})}</span></div>
							<div class="sp-row"><span>Min</span><span class="mono">{(stats[`min_${col}`] ?? 0).toLocaleString(undefined, {maximumFractionDigits: 2})}</span></div>
							<div class="sp-row"><span>Max</span><span class="mono">{(stats[`max_${col}`] ?? 0).toLocaleString(undefined, {maximumFractionDigits: 2})}</span></div>
							<div class="sp-row"><span>Std Dev</span><span class="mono">{(stats[`std_${col}`] ?? 0).toLocaleString(undefined, {maximumFractionDigits: 2})}</span></div>
						</div>
					{/each}
				</div>
			{:else if activeTab === 'regression'}
				<div class="analysis-panel">
					<div class="analysis-config card">
						<h4>Linear Regression</h4>
						<div class="config-row">
							<div class="config-field">
								<label class="qb-label" for="reg-x-col">X (Independent)</label>
								<select id="reg-x-col" class="input" bind:value={regXCol}>
									{#each numericHeaders as h}<option value={h}>{h}</option>{/each}
								</select>
							</div>
							<div class="config-field">
								<label class="qb-label" for="reg-y-col">Y (Dependent)</label>
								<select id="reg-y-col" class="input" bind:value={regYCol}>
									{#each numericHeaders as h}<option value={h}>{h}</option>{/each}
								</select>
							</div>
							<button class="btn btn-primary" onclick={runRegression}>Run Analysis</button>
						</div>
					</div>
					{#if regressionResult}
						<div class="result-cards">
							<div class="result-card card">
								<span class="rc-label">Slope</span>
								<span class="rc-value">{regressionResult.slope.toFixed(4)}</span>
							</div>
							<div class="result-card card">
								<span class="rc-label">Intercept</span>
								<span class="rc-value">{regressionResult.intercept.toFixed(4)}</span>
							</div>
							<div class="result-card card">
								<span class="rc-label">R² Score</span>
								<span class="rc-value" style="color: {regressionResult.rSquared > 0.7 ? 'var(--nx-emerald)' : regressionResult.rSquared > 0.4 ? 'var(--nx-amber)' : 'var(--nx-rose)'}">
									{regressionResult.rSquared.toFixed(4)}
								</span>
							</div>
							<div class="result-card card">
								<span class="rc-label">Equation</span>
								<span class="rc-equation mono">y = {regressionResult.slope.toFixed(2)}x + {regressionResult.intercept.toFixed(2)}</span>
							</div>
						</div>
					{/if}
				</div>
			{:else if activeTab === 'clustering'}
				<div class="analysis-panel">
					<div class="analysis-config card">
						<h4>K-Means Clustering</h4>
						<div class="config-row">
							<div class="config-field">
								<label class="qb-label" for="cluster-k">Clusters (K)</label>
								<input id="cluster-k" type="number" class="input" bind:value={clusterK} min="2" max="10" />
							</div>
							<button class="btn btn-primary" onclick={runClustering}>Run Clustering</button>
						</div>
					</div>
					{#if clusterResult}
						<div class="result-cards">
							<div class="result-card card">
								<span class="rc-label">Clusters</span>
								<span class="rc-value">{clusterResult.centroids.length}</span>
							</div>
							<div class="result-card card">
								<span class="rc-label">Iterations</span>
								<span class="rc-value">{clusterResult.iterations}</span>
							</div>
							{#each clusterResult.centroids as centroid, i}
								<div class="result-card card">
									<span class="rc-label">Cluster {i + 1} size</span>
									<span class="rc-value">{clusterResult.assignments.filter(a => a === i).length}</span>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.datalab { height: calc(100vh - var(--nx-header-height) - 40px); display: flex; flex-direction: column; }

	.upload-zone { flex: 1; display: flex; align-items: center; justify-content: center; }
	.upload-card {
		max-width: 520px; width: 100%; padding: 40px; text-align: center;
		display: flex; flex-direction: column; align-items: center; gap: 12px;
	}
	.upload-icon { font-size: 3rem; }
	.upload-card h2 { font-size: 1.5rem; }
	.upload-card p { color: var(--nx-text-secondary); font-size: 0.9rem; }
	.upload-actions { width: 100%; margin-top: 16px; display: flex; flex-direction: column; gap: 12px; }
	.upload-btn { padding: 12px 24px; font-size: 0.95rem; justify-content: center; }
	.upload-divider { display: flex; align-items: center; gap: 12px; color: var(--nx-text-muted); font-size: 0.8rem; }
	.upload-divider::before, .upload-divider::after { content: ''; flex: 1; height: 1px; background: var(--nx-border); }
	.sample-gen { text-align: left; }
	.gen-row { display: flex; gap: 8px; align-items: center; }
	.gen-suffix { font-size: 0.82rem; color: var(--nx-text-secondary); }
	.upload-features { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 20px; width: 100%; }
	.feature-item { display: flex; align-items: center; gap: 8px; font-size: 0.82rem; color: var(--nx-text-secondary); padding: 8px 12px; background: var(--nx-bg-tertiary); border-radius: var(--nx-radius-sm); }
	.fi-icon { font-size: 1rem; }

	.lab-layout { flex: 1; display: flex; flex-direction: column; gap: 12px; min-height: 0; }
	.lab-toolbar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
	.toolbar-left { display: flex; align-items: center; gap: 8px; }
	.data-info { font-size: 0.85rem; font-weight: 600; }
	.tab-bar { display: flex; gap: 2px; background: var(--nx-bg-elevated); border: 1px solid var(--nx-border); border-radius: var(--nx-radius-md); padding: 3px; }
	.tab-btn {
		padding: 6px 14px; border: none; background: transparent;
		color: var(--nx-text-secondary); font-size: 0.78rem; font-family: var(--nx-font-sans);
		cursor: pointer; border-radius: var(--nx-radius-sm); transition: all var(--nx-duration-fast) var(--nx-ease);
	}
	.tab-btn.active { background: var(--nx-accent-muted); color: var(--nx-accent-hover); font-weight: 600; }

	.filter-bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }

	.data-table-wrap {
		flex: 1; overflow: auto; border: 1px solid var(--nx-border);
		border-radius: var(--nx-radius-md); min-height: 0;
	}
	.data-table { width: 100%; border-collapse: collapse; font-size: 0.78rem; }
	.data-table th {
		position: sticky; top: 0; background: var(--nx-bg-tertiary); z-index: 2;
		padding: 8px 10px; text-align: left; font-size: 0.7rem; color: var(--nx-text-muted);
		text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 1px solid var(--nx-border);
	}
	.data-table td { padding: 6px 10px; border-bottom: 1px solid var(--nx-border-subtle); font-family: var(--nx-font-mono); font-size: 0.75rem; }
	.data-table td.number { text-align: right; color: var(--nx-cyan); }
	.data-table tr:hover td { background: rgba(99, 102, 241, 0.03); }
	.truncation-notice { padding: 10px; text-align: center; font-size: 0.78rem; color: var(--nx-text-muted); background: var(--nx-bg-tertiary); }

	.stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; overflow-y: auto; flex: 1; }
	.stat-panel { padding: 14px; }
	.sp-title { font-size: 0.85rem; margin-bottom: 10px; color: var(--nx-accent); }
	.sp-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 0.78rem; border-bottom: 1px solid var(--nx-border-subtle); }
	.mono { font-family: var(--nx-font-mono); }

	.analysis-panel { flex: 1; display: flex; flex-direction: column; gap: 16px; overflow-y: auto; }
	.analysis-config { padding: 16px; }
	.analysis-config h4 { margin-bottom: 12px; }
	.config-row { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; }
	.config-field { display: flex; flex-direction: column; gap: 4px; }

	.result-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
	.result-card { padding: 16px; text-align: center; }
	.rc-label { font-size: 0.72rem; color: var(--nx-text-tertiary); text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 6px; }
	.rc-value { font-size: 1.5rem; font-weight: 700; font-family: var(--nx-font-mono); }
	.rc-equation { font-size: 0.9rem; color: var(--nx-cyan); }
</style>
