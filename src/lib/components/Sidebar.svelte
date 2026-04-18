<script lang="ts">
	import { collaborators, currentUser } from '$lib/stores.svelte';

	let { activeModule = $bindable('dashboard'), collapsed = $bindable(false) } = $props();

	const navItems = [
		{ id: 'dashboard', label: 'Dashboard', icon: '⊞' },
		{ id: 'spreadsheet', label: 'Spreadsheet', icon: '⊟' },
		{ id: 'query', label: 'Query Builder', icon: '⧉' },
		{ id: 'pipelines', label: 'Pipelines', icon: '⟐' },
		{ id: 'datalab', label: 'Data Lab', icon: '⬡' },
		{ id: 'visualizations', label: 'Visualizations', icon: '◈' },
		{ id: 'search', label: 'Search', icon: '⊙' },
	];
</script>

<aside class="sidebar glass-strong" class:collapsed>
	<div class="sidebar-header">
		<div class="logo">
			<div class="logo-mark">
				<span class="logo-grid">
					{#each Array(9) as _, i}
						<span class="logo-cell" style="animation-delay: {i * 0.05}s"></span>
					{/each}
				</span>
			</div>
			{#if !collapsed}
				<div class="logo-text">
					<span class="logo-name">NexusGrid</span>
					<span class="logo-tag">Intelligence Platform</span>
				</div>
			{/if}
		</div>
		<button class="btn-icon btn-ghost collapse-btn" onclick={() => collapsed = !collapsed} aria-label="Toggle sidebar">
			<span class="collapse-icon" class:rotated={collapsed}>‹</span>
		</button>
	</div>

	<nav class="sidebar-nav">
		{#each navItems as item}
			<button
				class="nav-item"
				class:active={activeModule === item.id}
				onclick={() => activeModule = item.id}
				title={collapsed ? item.label : undefined}
			>
				<span class="nav-icon">{item.icon}</span>
				{#if !collapsed}
					<span class="nav-label">{item.label}</span>
				{/if}
				{#if activeModule === item.id}
					<span class="nav-indicator"></span>
				{/if}
			</button>
		{/each}
	</nav>

	<div class="sidebar-footer">
		{#if !collapsed}
			<div class="presence-list">
				<span class="presence-label">Online Now</span>
				<div class="avatars">
					<div class="avatar-dot" style="background: {currentUser.color}" title={currentUser.name}>
						{currentUser.name[0]}
					</div>
					{#each collaborators as user}
						<div class="avatar-dot" style="background: {user.color}" title={user.name}>
							{user.name[0]}
						</div>
					{/each}
				</div>
			</div>
		{/if}
		<div class="user-info">
			<div class="avatar-dot current" style="background: {currentUser.color}">
				{currentUser.name[0]}
			</div>
			{#if !collapsed}
				<div class="user-details">
					<span class="user-name">{currentUser.name}</span>
					<span class="user-role">{currentUser.role}</span>
				</div>
			{/if}
		</div>
	</div>
</aside>

<style>
	.sidebar {
		width: var(--nx-sidebar-width);
		height: 100vh;
		display: flex;
		flex-direction: column;
		border-right: 1px solid var(--nx-border);
		transition: width var(--nx-duration-normal) var(--nx-ease);
		flex-shrink: 0;
		z-index: 20;
		position: relative;
	}
	.sidebar.collapsed { width: var(--nx-sidebar-collapsed); }

	.sidebar-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 16px;
		border-bottom: 1px solid var(--nx-border-subtle);
		min-height: 57px;
	}

	.logo { display: flex; align-items: center; gap: 10px; overflow: hidden; }
	.logo-mark {
		width: 32px; height: 32px;
		display: flex; align-items: center; justify-content: center;
		flex-shrink: 0;
	}
	.logo-grid {
		display: grid;
		grid-template-columns: repeat(3, 8px);
		gap: 2px;
	}
	.logo-cell {
		width: 8px; height: 8px;
		background: var(--nx-gradient-brand);
		border-radius: 2px;
		animation: float 3s ease-in-out infinite;
	}
	.logo-text { overflow: hidden; white-space: nowrap; }
	.logo-name { 
		font-size: 1.05rem; font-weight: 800; display: block; letter-spacing: -0.02em; 
		background: var(--nx-gradient-brand);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-size: 200% auto;
		animation: gradientShift 6s linear infinite;
	}
	.logo-tag { font-size: 0.65rem; color: var(--nx-text-tertiary); text-transform: uppercase; letter-spacing: 0.08em; }

	.collapse-btn {
		flex-shrink: 0;
		border: none;
		cursor: pointer;
		background: transparent;
		color: var(--nx-text-tertiary);
		font-size: 1.2rem;
		width: 28px; height: 28px;
		display: flex; align-items: center; justify-content: center;
		border-radius: 6px;
		transition: all var(--nx-duration-fast) var(--nx-ease);
	}
	.collapse-btn:hover { background: var(--nx-bg-hover); color: var(--nx-text-primary); }
	.collapse-icon { transition: transform var(--nx-duration-normal) var(--nx-ease); display: inline-block; }
	.collapse-icon.rotated { transform: rotate(180deg); }

	.sidebar-nav {
		flex: 1;
		padding: 8px;
		display: flex;
		flex-direction: column;
		gap: 2px;
		overflow-y: auto;
	}

	.nav-item {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 12px;
		border: none;
		background: transparent;
		color: var(--nx-text-secondary);
		font-size: 0.85rem;
		font-family: var(--nx-font-sans);
		font-weight: 500;
		cursor: pointer;
		border-radius: var(--nx-radius-md);
		transition: all var(--nx-duration-fast) var(--nx-ease);
		position: relative;
		white-space: nowrap;
		overflow: hidden;
	}
	.nav-item:hover { background: var(--nx-bg-hover); color: var(--nx-text-primary); }
	.nav-item.active {
		background: linear-gradient(90deg, rgba(168, 85, 247, 0.15) 0%, transparent 100%);
		color: #fff;
		text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
	}
	.nav-icon { font-size: 1.1rem; flex-shrink: 0; width: 20px; text-align: center; transition: transform 0.3s ease; }
	.nav-item:hover .nav-icon { transform: scale(1.15); }
	.nav-indicator {
		position: absolute;
		left: 0; top: 10%;
		height: 80%; width: 3px;
		background: var(--nx-gradient-brand);
		border-radius: 0 4px 4px 0;
		box-shadow: 0 0 10px rgba(168, 85, 247, 0.6);
	}

	.sidebar-footer {
		padding: 12px;
		border-top: 1px solid var(--nx-border-subtle);
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.presence-list { display: flex; flex-direction: column; gap: 6px; }
	.presence-label { font-size: 0.7rem; color: var(--nx-text-tertiary); text-transform: uppercase; letter-spacing: 0.06em; }
	.avatars { display: flex; gap: -4px; }
	.avatar-dot {
		width: 28px; height: 28px;
		border-radius: 50%;
		display: flex; align-items: center; justify-content: center;
		font-size: 0.7rem; font-weight: 600;
		color: white;
		border: 2px solid var(--nx-bg-secondary);
		flex-shrink: 0;
		margin-left: -4px;
	}
	.avatar-dot:first-child { margin-left: 0; }
	.avatar-dot.current { width: 32px; height: 32px; font-size: 0.8rem; margin-left: 0; }

	.user-info {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 6px;
		border-radius: var(--nx-radius-md);
	}
	.user-details { overflow: hidden; }
	.user-name { display: block; font-size: 0.82rem; font-weight: 600; }
	.user-role { display: block; font-size: 0.7rem; color: var(--nx-text-tertiary); text-transform: capitalize; }
</style>
