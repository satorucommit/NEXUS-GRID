<script lang="ts">
	import { onMount } from 'svelte';

	let selectedTable = $state('sales');
	let selectedColumns = $state<string[]>(['*']);
	let whereClause = $state('');
	let groupByCol = $state('');
	let orderByCol = $state('');
	let orderDir = $state<'ASC' | 'DESC'>('ASC');
	let limitVal = $state(100);
	let joinTable = $state('');
	let joinOn = $state('');
	let queryResult = $state<{ columns: string[]; rows: Record<string, unknown>[]; time: number } | null>(null);
	let isExecuting = $state(false);

	const tables: Record<string, string[]> = {
		sales: ['id', 'date', 'region', 'product', 'revenue', 'quantity', 'cost', 'profit', 'status'],
		customers: ['id', 'name', 'email', 'segment', 'lifetime_value', 'join_date', 'country'],
		products: ['id', 'name', 'category', 'price', 'cost', 'margin', 'inventory'],
		regions: ['id', 'name', 'country', 'timezone', 'manager'],
	};

	const generatedSQL = $derived(() => {
		const cols = selectedColumns.includes('*') ? '*' : selectedColumns.join(', ');
		let sql = `SELECT ${cols}\nFROM ${selectedTable}`;
		if (joinTable && joinOn) sql += `\nJOIN ${joinTable} ON ${joinOn}`;
		if (whereClause) sql += `\nWHERE ${whereClause}`;
		if (groupByCol) sql += `\nGROUP BY ${groupByCol}`;
		if (orderByCol) sql += `\nORDER BY ${orderByCol} ${orderDir}`;
		sql += `\nLIMIT ${limitVal};`;
		return sql;
	});

	function toggleColumn(col: string) {
		if (col === '*') { selectedColumns = ['*']; return; }
		selectedColumns = selectedColumns.filter(c => c !== '*');
		if (selectedColumns.includes(col)) {
			selectedColumns = selectedColumns.filter(c => c !== col);
			if (selectedColumns.length === 0) selectedColumns = ['*'];
		} else {
			selectedColumns = [...selectedColumns, col];
		}
	}

	async function executeQuery() {
		isExecuting = true;
		await new Promise(r => setTimeout(r, 300 + Math.random() * 500));
		const cols = selectedColumns.includes('*') ? tables[selectedTable] : selectedColumns;
		const regions = ['North America', 'Europe', 'APAC', 'LATAM'];
		const products = ['Alpha', 'Beta', 'Gamma', 'Delta'];
		const rows: Record<string, unknown>[] = [];
		const count = Math.min(limitVal, 25);
		for (let i = 0; i < count; i++) {
			const row: Record<string, unknown> = {};
			for (const c of cols) {
				if (c === 'id') row[c] = i + 1;
				else if (c === 'date') row[c] = `2024-${String(Math.floor(Math.random()*12)+1).padStart(2,'0')}-${String(Math.floor(Math.random()*28)+1).padStart(2,'0')}`;
				else if (c === 'region' || c === 'country') row[c] = regions[Math.floor(Math.random() * regions.length)];
				else if (c === 'product' || c === 'name' || c === 'category') row[c] = products[Math.floor(Math.random() * products.length)];
				else if (c === 'revenue' || c === 'cost' || c === 'profit' || c === 'price' || c === 'lifetime_value' || c === 'margin') row[c] = Math.round(Math.random() * 50000 * 100) / 100;
				else if (c === 'quantity' || c === 'inventory') row[c] = Math.floor(Math.random() * 1000);
				else if (c === 'status') row[c] = ['Active', 'Pending', 'Completed'][Math.floor(Math.random() * 3)];
				else if (c === 'email') row[c] = `user${i}@example.com`;
				else if (c === 'segment') row[c] = ['Enterprise', 'SMB', 'Startup'][Math.floor(Math.random() * 3)];
				else row[c] = `val_${i}`;
			}
			rows.push(row);
		}
		queryResult = { columns: cols, rows, time: Math.round((300 + Math.random() * 500) * 10) / 10 };
		isExecuting = false;
	}
</script>

<div class="query-builder animate-in">
	<div class="qb-layout">
		<!-- Builder Panel -->
		<div class="qb-panel builder-panel">
			<h3 class="panel-title">⧉ Query Builder</h3>

			<!-- Table Selection -->
			<div class="qb-section">
					<!-- svelte-ignore a11y_label_has_associated_control -->
				<label class="qb-label">FROM Table</label>
				<div class="table-chips">
					{#each Object.keys(tables) as table}
						<button class="chip" class:active={selectedTable === table} onclick={() => { selectedTable = table; selectedColumns = ['*']; }}>
							{table}
						</button>
					{/each}
				</div>
			</div>

			<!-- Column Selection -->
			<div class="qb-section">
				<!-- svelte-ignore a11y_label_has_associated_control -->
				<label class="qb-label">SELECT Columns</label>
				<div class="col-grid">
					<button class="col-chip" class:active={selectedColumns.includes('*')} onclick={() => toggleColumn('*')}>* (all)</button>
					{#each tables[selectedTable] as col}
						<button class="col-chip" class:active={selectedColumns.includes(col)} onclick={() => toggleColumn(col)}>
							{col}
						</button>
					{/each}
				</div>
			</div>

			<!-- JOIN -->
			<div class="qb-section">
				<label class="qb-label" for="join-table-select">JOIN (optional)</label>
				<div class="qb-row">
					<select id="join-table-select" class="input" bind:value={joinTable}>
						<option value="">No join</option>
						{#each Object.keys(tables).filter(t => t !== selectedTable) as t}
							<option value={t}>{t}</option>
						{/each}
					</select>
					{#if joinTable}
						<input class="input" placeholder="ON condition" bind:value={joinOn} />
					{/if}
				</div>
			</div>

			<!-- WHERE -->
			<div class="qb-section">
				<label class="qb-label" for="where-clause">WHERE</label>
				<input id="where-clause" class="input" placeholder="e.g. revenue > 10000 AND region = 'Europe'" bind:value={whereClause} />
			</div>

			<!-- GROUP BY + ORDER BY -->
			<div class="qb-row">
				<div class="qb-section" style="flex:1">
					<label class="qb-label" for="group-by-col">GROUP BY</label>
					<select id="group-by-col" class="input" bind:value={groupByCol}>
						<option value="">None</option>
						{#each tables[selectedTable] as col}
							<option value={col}>{col}</option>
						{/each}
					</select>
				</div>
				<div class="qb-section" style="flex:1">
					<label class="qb-label" for="order-by-col">ORDER BY</label>
					<div class="qb-row">
						<select id="order-by-col" class="input" bind:value={orderByCol}>
							<option value="">None</option>
							{#each tables[selectedTable] as col}
								<option value={col}>{col}</option>
							{/each}
						</select>
						<button class="btn btn-ghost btn-sm" onclick={() => orderDir = orderDir === 'ASC' ? 'DESC' : 'ASC'}>
							{orderDir}
						</button>
					</div>
				</div>
			</div>

			<!-- LIMIT -->
			<div class="qb-section">
				<label class="qb-label" for="limit-val">LIMIT</label>
				<input id="limit-val" type="number" class="input" bind:value={limitVal} min="1" max="10000" />
			</div>

			<button class="btn btn-primary execute-btn" onclick={executeQuery} disabled={isExecuting}>
				{#if isExecuting}
					<span class="spinner"></span> Executing…
				{:else}
					▶ Execute Query
				{/if}
			</button>
		</div>

		<!-- SQL Preview + Results -->
		<div class="qb-panel results-panel">
			<!-- SQL Preview -->
			<div class="sql-preview">
				<div class="sql-header">
					<span class="sql-title">Generated SQL</span>
					<button class="btn btn-ghost btn-sm" onclick={() => navigator.clipboard.writeText(generatedSQL())}>📋 Copy</button>
				</div>
				<pre class="sql-code"><code>{generatedSQL()}</code></pre>
			</div>

			<!-- Results -->
			{#if queryResult}
				<div class="results-container">
					<div class="results-header">
						<span class="results-title">Results</span>
						<div class="results-meta">
							<span class="badge badge-emerald">{queryResult.rows.length} rows</span>
							<span class="badge badge-cyan">{queryResult.time}ms</span>
						</div>
					</div>
					<div class="results-table-wrap">
						<table class="results-table">
							<thead>
								<tr>
									{#each queryResult.columns as col}
										<th>{col}</th>
									{/each}
								</tr>
							</thead>
							<tbody>
								{#each queryResult.rows as row}
									<tr>
										{#each queryResult.columns as col}
											<td class:number={typeof row[col] === 'number'}>
												{typeof row[col] === 'number' ? (row[col] as number).toLocaleString() : row[col]}
											</td>
										{/each}
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</div>
			{:else}
				<div class="empty-results">
					<span class="empty-icon">⧉</span>
					<span class="empty-text">Build a query and click Execute to see results</span>
				</div>
			{/if}
		</div>
	</div>
</div>

<style>
	.query-builder { height: calc(100vh - var(--nx-header-height) - 40px); display: flex; flex-direction: column; }
	.qb-layout { display: grid; grid-template-columns: 380px 1fr; gap: 16px; flex: 1; min-height: 0; }

	.qb-panel {
		background: var(--nx-bg-elevated); border: 1px solid var(--nx-border);
		border-radius: var(--nx-radius-lg); padding: 18px; overflow-y: auto;
	}
	.panel-title { font-size: 1rem; font-weight: 700; margin-bottom: 16px; }

	.qb-section { margin-bottom: 14px; }
	.qb-label { display: block; font-size: 0.72rem; color: var(--nx-text-tertiary); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 6px; font-weight: 600; }
	.qb-row { display: flex; gap: 8px; }

	.table-chips, .col-grid { display: flex; flex-wrap: wrap; gap: 6px; }
	.chip, .col-chip {
		padding: 6px 14px; border-radius: var(--nx-radius-full);
		border: 1px solid var(--nx-border); background: var(--nx-bg-tertiary);
		color: var(--nx-text-secondary); font-size: 0.78rem; font-family: var(--nx-font-mono);
		cursor: pointer; transition: all var(--nx-duration-fast) var(--nx-ease);
	}
	.chip:hover, .col-chip:hover { border-color: var(--nx-border-hover); color: var(--nx-text-primary); }
	.chip.active, .col-chip.active {
		background: var(--nx-accent-muted); border-color: var(--nx-accent);
		color: var(--nx-accent-hover);
	}

	.execute-btn { width: 100%; margin-top: 8px; padding: 12px; font-size: 0.9rem; }
	.spinner {
		display: inline-block; width: 14px; height: 14px;
		border: 2px solid rgba(255,255,255,0.3); border-top-color: white;
		border-radius: 50%; animation: spin 0.6s linear infinite;
	}

	.results-panel { display: flex; flex-direction: column; gap: 16px; }

	.sql-preview { background: var(--nx-bg-tertiary); border: 1px solid var(--nx-border); border-radius: var(--nx-radius-md); overflow: hidden; }
	.sql-header { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; border-bottom: 1px solid var(--nx-border-subtle); }
	.sql-title { font-size: 0.78rem; font-weight: 600; color: var(--nx-text-secondary); }
	.sql-code {
		padding: 12px 16px; margin: 0; font-size: 0.82rem; font-family: var(--nx-font-mono);
		color: var(--nx-cyan); line-height: 1.6; overflow-x: auto; white-space: pre;
	}

	.results-container { flex: 1; display: flex; flex-direction: column; min-height: 0; }
	.results-header { display: flex; justify-content: space-between; align-items: center; }
	.results-title { font-size: 0.9rem; font-weight: 600; }
	.results-meta { display: flex; gap: 6px; }
	.results-table-wrap { flex: 1; overflow: auto; margin-top: 8px; border: 1px solid var(--nx-border); border-radius: var(--nx-radius-md); }

	.results-table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
	.results-table th {
		position: sticky; top: 0; background: var(--nx-bg-tertiary);
		padding: 8px 12px; text-align: left; font-size: 0.72rem;
		color: var(--nx-text-muted); text-transform: uppercase; letter-spacing: 0.04em;
		border-bottom: 1px solid var(--nx-border); font-weight: 600;
	}
	.results-table td {
		padding: 7px 12px; border-bottom: 1px solid var(--nx-border-subtle);
		font-family: var(--nx-font-mono); font-size: 0.78rem;
	}
	.results-table td.number { text-align: right; color: var(--nx-cyan); }
	.results-table tr:hover td { background: rgba(99, 102, 241, 0.03); }

	.empty-results {
		flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
		color: var(--nx-text-muted); gap: 8px;
	}
	.empty-icon { font-size: 3rem; opacity: 0.3; }
	.empty-text { font-size: 0.85rem; }

	@media (max-width: 1000px) { .qb-layout { grid-template-columns: 1fr; } }
</style>
