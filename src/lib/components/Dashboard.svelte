<script lang="ts">
	import { metrics, workflows, collaborators, currentUser } from '$lib/stores.svelte';
	import MiniChart from './MiniChart.svelte';

	let { onnavigate }: { onnavigate: (module: string) => void } = $props();

	const quickActions = [
		{ id: 'spreadsheet', label: 'Collaborative Sheet', desc: 'Real-time multi-user editing with CRDTs', icon: '⊟', color: 'var(--nx-accent)' },
		{ id: 'query', label: 'Query Builder', desc: 'Visual SQL with drag-and-drop', icon: '⧉', color: 'var(--nx-cyan)' },
		{ id: 'datalab', label: 'Data Lab', desc: 'Browser-side data science with WASM', icon: '⬡', color: 'var(--nx-violet)' },
		{ id: 'pipelines', label: 'Pipelines', desc: 'Durable ETL workflow orchestration', icon: '⟐', color: 'var(--nx-emerald)' },
	];

	const recentDatasets = [
		{ name: 'sales_2024_q4.csv', rows: '1.2M', size: '84MB', updated: '2h ago' },
		{ name: 'sensor_telemetry.parquet', rows: '5.8M', size: '320MB', updated: '15m ago' },
		{ name: 'customer_segments.json', rows: '45K', size: '12MB', updated: '1d ago' },
		{ name: 'revenue_forecast.xlsx', rows: '180K', size: '28MB', updated: '4h ago' },
	];
</script>

<div class="dashboard animate-in">
	<!-- Hero Stats -->
	<div class="stats-grid">
		<div class="stat-card">
			<div class="stat-header">
				<span class="stat-icon" style="color: var(--nx-accent)">⊞</span>
				<span class="stat-trend up">+12%</span>
			</div>
			<div class="stat-value">{metrics.activeUsers}</div>
			<div class="stat-label">Active Users</div>
			<div class="stat-chart"><MiniChart color="99, 102, 241" /></div>
		</div>
		<div class="stat-card">
			<div class="stat-header">
				<span class="stat-icon" style="color: var(--nx-cyan)">⧉</span>
				<span class="stat-trend up">+8%</span>
			</div>
			<div class="stat-value">{metrics.queryRate.toLocaleString()}</div>
			<div class="stat-label">Queries / sec</div>
			<div class="stat-chart"><MiniChart color="6, 182, 212" /></div>
		</div>
		<div class="stat-card">
			<div class="stat-header">
				<span class="stat-icon" style="color: var(--nx-emerald)">◈</span>
				<span class="stat-trend" class:good={metrics.latency < 50} class:warn={metrics.latency >= 50}>{metrics.latency.toFixed(0)}ms</span>
			</div>
			<div class="stat-value">{metrics.uptime}%</div>
			<div class="stat-label">Uptime (SLA)</div>
			<div class="stat-chart"><MiniChart color="16, 185, 129" /></div>
		</div>
		<div class="stat-card">
			<div class="stat-header">
				<span class="stat-icon" style="color: var(--nx-violet)">⬡</span>
				<span class="stat-trend">{metrics.cpu.toFixed(0)}%</span>
			</div>
			<div class="stat-value">{metrics.memory.toFixed(0)}%</div>
			<div class="stat-label">Memory Usage</div>
			<div class="stat-chart"><MiniChart color="139, 92, 246" /></div>
		</div>
	</div>

	<div class="dashboard-grid">
		<!-- Quick Actions -->
		<div class="section quick-actions-section">
			<h2 class="section-title">Quick Actions</h2>
			<div class="quick-grid">
				{#each quickActions as action}
					<button class="quick-card card" onclick={() => onnavigate(action.id)}>
						<span class="quick-icon" style="color: {action.color}">{action.icon}</span>
						<span class="quick-label">{action.label}</span>
						<span class="quick-desc">{action.desc}</span>
						<span class="quick-arrow">→</span>
					</button>
				{/each}
			</div>
		</div>

		<!-- Active Pipelines -->
		<div class="section pipelines-section">
			<div class="section-header">
				<h2 class="section-title">Active Pipelines</h2>
				<button class="btn btn-ghost btn-sm" onclick={() => onnavigate('pipelines')}>View All →</button>
			</div>
			<div class="pipeline-list">
				{#each workflows as wf}
					<div class="pipeline-item card">
						<div class="pipeline-info">
							<span class="pipeline-name">{wf.name}</span>
							<span class="pipeline-desc">{wf.description}</span>
						</div>
						<div class="pipeline-meta">
							<span class="badge" class:badge-emerald={wf.status === 'completed'} class:badge-cyan={wf.status === 'running'} class:badge-amber={wf.status === 'draft'} class:badge-rose={wf.status === 'failed'}>
								{wf.status}
							</span>
							<div class="pipeline-progress">
								<div class="progress-bar">
									<div class="progress-fill" style="width: {wf.steps.filter(s => s.status === 'completed').length / wf.steps.length * 100}%"></div>
								</div>
								<span class="progress-text">{wf.steps.filter(s => s.status === 'completed').length}/{wf.steps.length} steps</span>
							</div>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<!-- Recent Datasets -->
		<div class="section datasets-section">
			<div class="section-header">
				<h2 class="section-title">Recent Datasets</h2>
				<button class="btn btn-ghost btn-sm" onclick={() => onnavigate('datalab')}>Browse →</button>
			</div>
			<div class="dataset-table">
				<div class="dt-header">
					<span>Name</span><span>Rows</span><span>Size</span><span>Updated</span>
				</div>
				{#each recentDatasets as ds}
					<div class="dt-row">
						<span class="dt-name">📄 {ds.name}</span>
						<span class="dt-cell mono">{ds.rows}</span>
						<span class="dt-cell mono">{ds.size}</span>
						<span class="dt-cell">{ds.updated}</span>
					</div>
				{/each}
			</div>
		</div>

		<!-- Team Activity -->
		<div class="section team-section">
			<h2 class="section-title">Team Activity</h2>
			<div class="team-list">
				<div class="team-member">
					<div class="avatar-dot" style="background: {currentUser.color}">{currentUser.name[0]}</div>
					<div class="member-info">
						<span class="member-name">{currentUser.name} <span class="you-tag">(You)</span></span>
						<span class="member-action">Editing Sales Q4 Spreadsheet</span>
					</div>
					<span class="member-time">now</span>
				</div>
				{#each collaborators as user, i}
					<div class="team-member">
						<div class="avatar-dot" style="background: {user.color}">{user.name[0]}</div>
						<div class="member-info">
							<span class="member-name">{user.name}</span>
							<span class="member-action">{['Running regression analysis', 'Building revenue query', 'Reviewing pipeline output'][i] ?? 'Online'}</span>
						</div>
						<span class="member-time">{['2m', '5m', '12m'][i]} ago</span>
					</div>
				{/each}
			</div>
		</div>
	</div>
</div>

<style>
	.dashboard { display: flex; flex-direction: column; gap: 20px; }

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 16px;
	}
	.stat-card {
		background: linear-gradient(180deg, rgba(30, 42, 74, 0.4) 0%, rgba(19, 26, 48, 0.4) 100%);
		backdrop-filter: blur(20px);
		border: 1px solid rgba(255, 255, 255, 0.05);
		border-radius: var(--nx-radius-lg);
		padding: 18px;
		position: relative;
		overflow: hidden;
		transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
	}
	.stat-card::after {
		content: ''; position: absolute; inset: 0;
		background: radial-gradient(circle at var(--mouse-x, 50%) var(--mouse-y, -20%), rgba(255,255,255,0.08), transparent 50%);
		opacity: 0; transition: opacity 0.3s ease; pointer-events: none;
	}
	.stat-card:hover {
		border-color: rgba(168, 85, 247, 0.3);
		box-shadow: 0 10px 40px rgba(168, 85, 247, 0.15), inset 0 1px 1px rgba(255, 255, 255, 0.1);
		transform: translateY(-4px);
	}
	.stat-card:hover::after { opacity: 1; }
	.stat-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
	.stat-icon { font-size: 1.2rem; }
	.stat-trend { font-size: 0.72rem; font-weight: 600; font-family: var(--nx-font-mono); }
	.stat-trend.up { color: var(--nx-emerald); }
	.stat-trend.good { color: var(--nx-emerald); }
	.stat-trend.warn { color: var(--nx-amber); }
	.stat-value { font-size: 1.8rem; font-weight: 800; letter-spacing: -0.03em; }
	.stat-label { font-size: 0.75rem; color: var(--nx-text-tertiary); margin-top: 2px; }
	.stat-chart { margin-top: 8px; height: 32px; }

	.dashboard-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
	}

	.section-title { font-size: 0.95rem; font-weight: 600; }
	.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
	.section { background: var(--nx-bg-elevated); border: 1px solid var(--nx-border); border-radius: var(--nx-radius-lg); padding: 18px; }

	.quick-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 12px; }
	.quick-card {
		display: flex; flex-direction: column; gap: 4px;
		padding: 14px; cursor: pointer; position: relative; overflow: hidden;
		font-family: var(--nx-font-sans); text-align: left;
		background: linear-gradient(135deg, rgba(255,255,255,0.03) 0%, transparent 100%);
		border: 1px solid rgba(255,255,255,0.05);
		border-radius: var(--nx-radius-lg);
		transition: all 0.3s ease;
	}
	.quick-card:hover {
		background: linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(99, 102, 241, 0.05) 100%);
		border-color: rgba(168, 85, 247, 0.4);
		transform: translateY(-3px);
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.1);
	}
	.quick-icon { font-size: 1.4rem; transition: transform 0.3s ease; }
	.quick-card:hover .quick-icon { transform: scale(1.1); }
	.quick-label { font-size: 0.85rem; font-weight: 600; color: var(--nx-text-primary); }
	.quick-desc { font-size: 0.72rem; color: var(--nx-text-tertiary); line-height: 1.4; }
	.quick-arrow {
		position: absolute; top: 14px; right: 14px;
		color: var(--nx-text-muted); font-size: 1rem;
		transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.3s ease;
	}
	.quick-card:hover .quick-arrow { transform: translateX(4px) scale(1.1); color: var(--nx-accent); }

	.pipeline-list { display: flex; flex-direction: column; gap: 8px; }
	.pipeline-item { padding: 14px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
	.pipeline-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
	.pipeline-name { font-size: 0.85rem; font-weight: 600; }
	.pipeline-desc { font-size: 0.72rem; color: var(--nx-text-tertiary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.pipeline-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
	.pipeline-progress { display: flex; align-items: center; gap: 8px; }
	.progress-bar { width: 60px; height: 4px; background: var(--nx-bg-hover); border-radius: 2px; overflow: hidden; }
	.progress-fill { height: 100%; background: var(--nx-gradient-brand); border-radius: 2px; transition: width 0.3s var(--nx-ease); }
	.progress-text { font-size: 0.68rem; color: var(--nx-text-muted); font-family: var(--nx-font-mono); }

	.dataset-table { margin-top: 12px; }
	.dt-header { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; padding: 8px 12px; font-size: 0.7rem; color: var(--nx-text-muted); text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid var(--nx-border-subtle); }
	.dt-row { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; padding: 10px 12px; font-size: 0.82rem; border-bottom: 1px solid var(--nx-border-subtle); transition: background var(--nx-duration-fast) var(--nx-ease); }
	.dt-row:hover { background: var(--nx-bg-hover); }
	.dt-name { font-weight: 500; }
	.dt-cell { color: var(--nx-text-secondary); }
	.mono { font-family: var(--nx-font-mono); }

	.team-list { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
	.team-member { display: flex; align-items: center; gap: 10px; }
	.avatar-dot { width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 600; color: white; flex-shrink: 0; }
	.member-info { flex: 1; min-width: 0; }
	.member-name { font-size: 0.82rem; font-weight: 600; display: block; }
	.you-tag { color: var(--nx-accent); font-weight: 400; }
	.member-action { font-size: 0.72rem; color: var(--nx-text-tertiary); display: block; }
	.member-time { font-size: 0.68rem; color: var(--nx-text-muted); font-family: var(--nx-font-mono); }

	@media (max-width: 1200px) {
		.stats-grid { grid-template-columns: repeat(2, 1fr); }
		.dashboard-grid { grid-template-columns: 1fr; }
	}
</style>
