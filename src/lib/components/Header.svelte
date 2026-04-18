<script lang="ts">
	import { notifications, metrics } from '$lib/stores.svelte';

	let { activeModule, commandPaletteOpen = $bindable(false) } = $props();

	const moduleNames: Record<string, string> = {
		dashboard: 'Dashboard',
		spreadsheet: 'Collaborative Spreadsheet',
		query: 'Visual Query Builder',
		pipelines: 'Data Pipelines',
		datalab: 'Data Lab',
		visualizations: 'Visualizations',
		search: 'Intelligent Search',
	};

	let showNotifications = $state(false);
	const unreadCount = $derived(notifications.filter(n => !n.read).length);

	function formatLatency(ms: number): string {
		return `${ms.toFixed(0)}ms`;
	}
</script>

<header class="header glass-strong">
	<div class="header-left">
		<h1 class="page-title">{moduleNames[activeModule] ?? 'Dashboard'}</h1>
		<div class="header-badges">
			<span class="badge badge-emerald">● Live</span>
			<span class="badge badge-cyan">{metrics.activeUsers} users</span>
		</div>
	</div>

	<div class="header-center">
		<button class="search-trigger" onclick={() => commandPaletteOpen = true}>
			<span class="search-icon">⊙</span>
			<span class="search-text">Search or command…</span>
			<kbd class="search-kbd">Ctrl+K</kbd>
		</button>
	</div>

	<div class="header-right">
		<div class="metric-pills">
			<div class="metric-pill">
				<span class="metric-label">Latency</span>
				<span class="metric-value" class:good={metrics.latency < 50} class:warn={metrics.latency >= 50}>{formatLatency(metrics.latency)}</span>
			</div>
			<div class="metric-pill">
				<span class="metric-label">Queries/s</span>
				<span class="metric-value">{metrics.queryRate.toLocaleString()}</span>
			</div>
		</div>

		<div class="header-actions">
			<button class="btn-icon btn-ghost notification-btn" onclick={() => showNotifications = !showNotifications} aria-label="Notifications">
				<span>🔔</span>
				{#if unreadCount > 0}
					<span class="notif-badge">{unreadCount}</span>
				{/if}
			</button>
		</div>

		{#if showNotifications}
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div class="notif-backdrop" onclick={() => showNotifications = false}></div>
			<div class="notif-dropdown glass-strong">
				<div class="notif-header">
					<span>Notifications</span>
					<button class="btn btn-ghost btn-sm" onclick={() => notifications.forEach(n => n.read = true)}>Mark all read</button>
				</div>
				{#each notifications as notif}
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div class="notif-item" class:unread={!notif.read} onclick={() => notif.read = true}>
						<div class="notif-dot {notif.type}"></div>
						<div class="notif-content">
							<span class="notif-title">{notif.title}</span>
							<span class="notif-msg">{notif.message}</span>
							<span class="notif-time">{new Date(notif.timestamp).toLocaleTimeString()}</span>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</header>

<style>
	.header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: var(--nx-header-height);
		padding: 0 20px;
		border-bottom: 1px solid var(--nx-border);
		flex-shrink: 0;
		z-index: 15;
		gap: 16px;
		position: relative;
	}
	.header-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
	.page-title { font-size: 1rem; font-weight: 600; white-space: nowrap; }
	.header-badges { display: flex; gap: 6px; }

	.header-center { flex: 1; max-width: 480px; margin: 0 auto; }
	.search-trigger {
		display: flex; align-items: center; gap: 8px;
		width: 100%; padding: 8px 16px;
		background: linear-gradient(180deg, rgba(30, 42, 74, 0.4) 0%, rgba(19, 26, 48, 0.4) 100%);
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: var(--nx-radius-full);
		color: var(--nx-text-tertiary);
		font-size: 0.85rem; font-family: var(--nx-font-sans);
		cursor: pointer;
		transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
		box-shadow: inset 0 1px 1px rgba(255,255,255,0.05);
	}
	.search-trigger:hover { 
		border-color: rgba(168, 85, 247, 0.4); 
		background: rgba(19, 26, 48, 0.8);
		box-shadow: 0 0 20px rgba(168, 85, 247, 0.2), inset 0 1px 1px rgba(255,255,255,0.1);
		transform: translateY(-1px);
		color: var(--nx-text-primary);
	}
	.search-icon { font-size: 1rem; color: var(--nx-accent); }
	.search-text { flex: 1; text-align: left; }
	.search-kbd {
		padding: 3px 8px; font-size: 0.65rem;
		background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
		border-radius: 4px; font-family: var(--nx-font-mono);
		color: var(--nx-text-secondary);
		box-shadow: 0 1px 2px rgba(0,0,0,0.2);
	}

	.header-right { display: flex; align-items: center; gap: 12px; position: relative; }
	.metric-pills { display: flex; gap: 8px; }
	.metric-pill {
		display: flex; flex-direction: column; align-items: center;
		padding: 2px 10px; border-radius: var(--nx-radius-sm);
		background: var(--nx-bg-tertiary);
	}
	.metric-label { font-size: 0.6rem; color: var(--nx-text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
	.metric-value { font-size: 0.78rem; font-weight: 600; font-family: var(--nx-font-mono); }
	.metric-value.good { color: var(--nx-emerald); }
	.metric-value.warn { color: var(--nx-amber); }

	.header-actions { display: flex; gap: 4px; }
	.notification-btn {
		position: relative; border: 1px solid transparent; background: transparent;
		color: var(--nx-text-secondary); font-size: 1.1rem;
		cursor: pointer; padding: 8px; border-radius: 50%;
		transition: all 0.3s ease;
		display: flex; align-items: center; justify-content: center;
	}
	.notification-btn:hover { 
		background: rgba(255,255,255,0.05); 
		border-color: rgba(255,255,255,0.1);
		transform: rotate(10deg);
		color: var(--nx-text-primary);
	}
	.notif-badge {
		position: absolute; top: -2px; right: -2px;
		width: 18px; height: 18px;
		background: var(--nx-gradient-brand); color: white;
		font-size: 0.65rem; font-weight: 700;
		border-radius: 50%;
		display: flex; align-items: center; justify-content: center;
		box-shadow: 0 0 10px rgba(236, 72, 153, 0.6);
		animation: pulse 2s infinite;
	}

	.notif-backdrop {
		position: fixed; inset: 0; z-index: 90;
	}
	.notif-dropdown {
		position: absolute; top: 100%; right: 0; margin-top: 8px;
		width: 360px; max-height: 400px; overflow-y: auto;
		border-radius: var(--nx-radius-lg);
		z-index: 100;
		animation: fadeIn 0.2s var(--nx-ease);
	}
	.notif-header {
		display: flex; justify-content: space-between; align-items: center;
		padding: 12px 16px; border-bottom: 1px solid var(--nx-border-subtle);
		font-weight: 600; font-size: 0.85rem;
	}
	.notif-item {
		display: flex; gap: 10px; padding: 12px 16px;
		border-bottom: 1px solid var(--nx-border-subtle);
		cursor: pointer; transition: background var(--nx-duration-fast) var(--nx-ease);
	}
	.notif-item:hover { background: var(--nx-bg-hover); }
	.notif-item.unread { background: rgba(99, 102, 241, 0.04); }
	.notif-dot {
		width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; margin-top: 5px;
	}
	.notif-dot.info { background: var(--nx-accent); }
	.notif-dot.success { background: var(--nx-emerald); }
	.notif-dot.warning { background: var(--nx-amber); }
	.notif-dot.error { background: var(--nx-rose); }
	.notif-content { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
	.notif-title { font-size: 0.82rem; font-weight: 600; }
	.notif-msg { font-size: 0.75rem; color: var(--nx-text-secondary); }
	.notif-time { font-size: 0.68rem; color: var(--nx-text-muted); font-family: var(--nx-font-mono); }
</style>
