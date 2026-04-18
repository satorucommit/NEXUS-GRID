<script lang="ts">
	import { workflows } from '$lib/stores.svelte';

	let selectedWorkflow = $state(workflows[0]);

	const stepIcons: Record<string, string> = {
		import: '📥', validate: '✅', transform: '🔄', filter: '🔍',
		aggregate: '📊', notify: '📧', export: '📤'
	};
	const statusColors: Record<string, string> = {
		completed: 'var(--nx-emerald)', running: 'var(--nx-cyan)',
		pending: 'var(--nx-text-muted)', failed: 'var(--nx-rose)', skipped: 'var(--nx-text-tertiary)'
	};

	function formatDuration(start?: number, end?: number): string {
		if (!start) return '—';
		const dur = (end || Date.now()) - start;
		if (dur < 1000) return `${dur}ms`;
		if (dur < 60000) return `${(dur / 1000).toFixed(1)}s`;
		return `${(dur / 60000).toFixed(1)}m`;
	}

	function formatRows(n?: number): string {
		if (n == null) return '—';
		if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
		if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
		return n.toString();
	}

	async function runWorkflow() {
		if (selectedWorkflow.status === 'running') return;
		selectedWorkflow.status = 'running';
		for (const step of selectedWorkflow.steps) {
			step.status = 'running';
			step.startTime = Date.now();
			step.progress = 0;
			for (let p = 0; p <= 100; p += 5) {
				await new Promise(r => setTimeout(r, 80));
				step.progress = p;
			}
			step.status = 'completed';
			step.endTime = Date.now();
			step.outputRows = step.inputRows ? Math.floor(step.inputRows * (0.95 + Math.random() * 0.05)) : Math.floor(Math.random() * 100000 + 10000);
		}
		selectedWorkflow.status = 'completed';
		selectedWorkflow.updatedAt = Date.now();
	}
</script>

<div class="pipelines animate-in">
	<div class="pipe-layout">
		<!-- Workflow List -->
		<div class="pipe-list-panel">
			<div class="pipe-list-header">
				<h3>Workflows</h3>
				<button class="btn btn-primary btn-sm">+ New</button>
			</div>
			{#each workflows as wf}
				<button class="wf-card card" class:active={selectedWorkflow?.id === wf.id} onclick={() => selectedWorkflow = wf}>
					<div class="wf-card-top">
						<span class="wf-name">{wf.name}</span>
						<span class="badge" class:badge-emerald={wf.status === 'completed'} class:badge-cyan={wf.status === 'running'} class:badge-amber={wf.status === 'draft'}>{wf.status}</span>
					</div>
					<span class="wf-desc">{wf.description}</span>
					<div class="wf-card-meta">
						<span>{wf.steps.length} steps</span>
						<span>•</span>
						<span>{new Date(wf.updatedAt).toLocaleDateString()}</span>
					</div>
				</button>
			{/each}
		</div>

		<!-- Workflow Detail -->
		{#if selectedWorkflow}
			<div class="pipe-detail-panel">
				<div class="detail-header">
					<div>
						<h2>{selectedWorkflow.name}</h2>
						<p class="detail-desc">{selectedWorkflow.description}</p>
					</div>
					<button class="btn btn-primary" onclick={runWorkflow} disabled={selectedWorkflow.status === 'running'}>
						{selectedWorkflow.status === 'running' ? '⏳ Running…' : '▶ Run Pipeline'}
					</button>
				</div>

				<!-- Pipeline Visualization -->
				<div class="pipeline-viz">
					{#each selectedWorkflow.steps as step, i}
						<div class="step-node" class:completed={step.status === 'completed'} class:running={step.status === 'running'} class:pending={step.status === 'pending'}>
							<div class="step-icon-wrap" style="--step-color: {statusColors[step.status]}">
								<span class="step-icon">{stepIcons[step.type] ?? '⬡'}</span>
								{#if step.status === 'running'}
									<svg class="step-progress-ring" viewBox="0 0 40 40">
										<circle cx="20" cy="20" r="17" fill="none" stroke="var(--nx-border)" stroke-width="2.5" />
										<circle cx="20" cy="20" r="17" fill="none" stroke="var(--nx-cyan)" stroke-width="2.5"
											stroke-dasharray="{2 * Math.PI * 17}" stroke-dashoffset="{2 * Math.PI * 17 * (1 - step.progress / 100)}"
											stroke-linecap="round" transform="rotate(-90 20 20)" />
									</svg>
								{/if}
							</div>
							<div class="step-info">
								<span class="step-name">{step.name}</span>
								<span class="step-type badge" class:badge-accent={step.status === 'pending'} class:badge-cyan={step.status === 'running'} class:badge-emerald={step.status === 'completed'} class:badge-rose={step.status === 'failed'}>{step.type}</span>
							</div>
							<div class="step-meta">
								{#if step.status === 'running'}
									<span class="step-progress-text">{step.progress}%</span>
								{/if}
								<span class="step-duration">{formatDuration(step.startTime, step.endTime)}</span>
								{#if step.outputRows != null}
									<span class="step-rows">{formatRows(step.outputRows)} rows</span>
								{/if}
							</div>
							{#if i < selectedWorkflow.steps.length - 1}
								<div class="step-connector" class:active={step.status === 'completed'}></div>
							{/if}
						</div>
					{/each}
				</div>

				<!-- Step Details Table -->
				<div class="steps-table">
					<div class="st-header">
						<span>Step</span><span>Type</span><span>Status</span><span>Progress</span><span>Input</span><span>Output</span><span>Duration</span>
					</div>
					{#each selectedWorkflow.steps as step}
						<div class="st-row">
							<span class="st-name">{step.name}</span>
							<span class="st-type mono">{step.type}</span>
							<span class="st-status" style="color: {statusColors[step.status]}">{step.status}</span>
							<span class="st-progress">
								<div class="mini-progress"><div class="mini-fill" style="width: {step.progress}%"></div></div>
							</span>
							<span class="mono">{formatRows(step.inputRows)}</span>
							<span class="mono">{formatRows(step.outputRows)}</span>
							<span class="mono">{formatDuration(step.startTime, step.endTime)}</span>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	.pipelines { height: calc(100vh - var(--nx-header-height) - 40px); }
	.pipe-layout { display: grid; grid-template-columns: 300px 1fr; gap: 16px; height: 100%; }

	.pipe-list-panel {
		background: var(--nx-bg-elevated); border: 1px solid var(--nx-border);
		border-radius: var(--nx-radius-lg); padding: 16px;
		display: flex; flex-direction: column; gap: 10px; overflow-y: auto;
	}
	.pipe-list-header { display: flex; justify-content: space-between; align-items: center; }
	.pipe-list-header h3 { font-size: 0.95rem; }

	.wf-card {
		padding: 14px; display: flex; flex-direction: column; gap: 4px;
		cursor: pointer; text-align: left; font-family: var(--nx-font-sans);
		width: 100%;
	}
	.wf-card.active { border-color: var(--nx-accent); background: var(--nx-accent-muted); }
	.wf-card-top { display: flex; justify-content: space-between; align-items: center; }
	.wf-name { font-weight: 600; font-size: 0.85rem; }
	.wf-desc { font-size: 0.72rem; color: var(--nx-text-tertiary); }
	.wf-card-meta { display: flex; gap: 6px; font-size: 0.68rem; color: var(--nx-text-muted); font-family: var(--nx-font-mono); }

	.pipe-detail-panel {
		background: var(--nx-bg-elevated); border: 1px solid var(--nx-border);
		border-radius: var(--nx-radius-lg); padding: 20px;
		display: flex; flex-direction: column; gap: 20px; overflow-y: auto;
	}
	.detail-header { display: flex; justify-content: space-between; align-items: flex-start; }
	.detail-header h2 { font-size: 1.1rem; }
	.detail-desc { font-size: 0.82rem; color: var(--nx-text-secondary); margin-top: 4px; }

	.pipeline-viz {
		display: flex; align-items: flex-start; gap: 0; padding: 20px 0;
		overflow-x: auto;
	}
	.step-node {
		display: flex; flex-direction: column; align-items: center; gap: 8px;
		position: relative; min-width: 100px; padding: 0 8px;
	}
	.step-icon-wrap {
		width: 48px; height: 48px; border-radius: 50%;
		background: var(--nx-bg-surface); border: 2px solid var(--step-color, var(--nx-border));
		display: flex; align-items: center; justify-content: center;
		font-size: 1.2rem; position: relative;
		transition: all var(--nx-duration-normal) var(--nx-ease);
	}
	.step-node.completed .step-icon-wrap { border-color: var(--nx-emerald); box-shadow: 0 0 12px rgba(16, 185, 129, 0.2); }
	.step-node.running .step-icon-wrap { border-color: var(--nx-cyan); box-shadow: 0 0 16px rgba(6, 182, 212, 0.3); }
	.step-progress-ring { position: absolute; inset: -3px; width: calc(100% + 6px); height: calc(100% + 6px); }
	.step-info { text-align: center; }
	.step-name { font-size: 0.75rem; font-weight: 600; display: block; margin-bottom: 4px; }
	.step-meta { display: flex; flex-direction: column; align-items: center; gap: 2px; }
	.step-progress-text { font-size: 0.7rem; color: var(--nx-cyan); font-weight: 600; font-family: var(--nx-font-mono); }
	.step-duration { font-size: 0.68rem; color: var(--nx-text-muted); font-family: var(--nx-font-mono); }
	.step-rows { font-size: 0.68rem; color: var(--nx-text-tertiary); font-family: var(--nx-font-mono); }

	.step-connector {
		position: absolute; top: 24px; left: calc(50% + 24px);
		width: calc(100% - 48px + 16px); height: 2px;
		background: var(--nx-border); z-index: -1;
	}
	.step-connector.active { background: var(--nx-emerald); }

	.steps-table {
		background: var(--nx-bg-tertiary); border: 1px solid var(--nx-border);
		border-radius: var(--nx-radius-md); overflow: hidden;
	}
	.st-header {
		display: grid; grid-template-columns: 2fr 1fr 1fr 1.5fr 1fr 1fr 1fr;
		padding: 8px 14px; font-size: 0.7rem; color: var(--nx-text-muted);
		text-transform: uppercase; letter-spacing: 0.05em;
		border-bottom: 1px solid var(--nx-border); font-weight: 600;
	}
	.st-row {
		display: grid; grid-template-columns: 2fr 1fr 1fr 1.5fr 1fr 1fr 1fr;
		padding: 10px 14px; font-size: 0.8rem;
		border-bottom: 1px solid var(--nx-border-subtle);
		align-items: center;
	}
	.st-row:hover { background: var(--nx-bg-hover); }
	.st-name { font-weight: 500; }
	.st-type { color: var(--nx-text-secondary); }
	.mono { font-family: var(--nx-font-mono); font-size: 0.75rem; color: var(--nx-text-secondary); }

	.mini-progress { width: 100%; height: 4px; background: var(--nx-bg-hover); border-radius: 2px; overflow: hidden; }
	.mini-fill { height: 100%; background: var(--nx-gradient-brand); border-radius: 2px; transition: width 0.3s; }
</style>
