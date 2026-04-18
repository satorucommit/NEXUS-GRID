<script lang="ts">
	import { onMount } from 'svelte';

	let { open = $bindable(false), onselect }: { open: boolean; onselect: (module: string) => void } = $props();
	let query = $state('');
	let selectedIdx = $state(0);
	// svelte-ignore non_reactive_update
	let inputEl: HTMLInputElement;

	const commands = [
		{ id: 'dashboard', label: 'Go to Dashboard', icon: '⊞', category: 'Navigation', kbd: '' },
		{ id: 'spreadsheet', label: 'Open Spreadsheet', icon: '⊟', category: 'Navigation', kbd: '' },
		{ id: 'query', label: 'Open Query Builder', icon: '⧉', category: 'Navigation', kbd: '' },
		{ id: 'pipelines', label: 'Open Pipelines', icon: '⟐', category: 'Navigation', kbd: '' },
		{ id: 'datalab', label: 'Open Data Lab', icon: '⬡', category: 'Navigation', kbd: '' },
		{ id: 'visualizations', label: 'Open Visualizations', icon: '◈', category: 'Navigation', kbd: '' },
		{ id: 'search', label: 'Open Search', icon: '⊙', category: 'Navigation', kbd: '' },
		{ id: 'new-query', label: 'New SQL Query', icon: '+', category: 'Actions', kbd: '' },
		{ id: 'new-pipeline', label: 'Create Pipeline', icon: '+', category: 'Actions', kbd: '' },
		{ id: 'upload', label: 'Upload Dataset', icon: '📁', category: 'Actions', kbd: '' },
		{ id: 'export', label: 'Export Results', icon: '📤', category: 'Actions', kbd: '' },
		{ id: 'theme', label: 'Toggle Theme', icon: '🎨', category: 'Settings', kbd: '' },
		{ id: 'shortcuts', label: 'Keyboard Shortcuts', icon: '⌨️', category: 'Help', kbd: '?' },
	];

	const filtered = $derived(
		query.trim()
			? commands.filter(c => c.label.toLowerCase().includes(query.toLowerCase()) || c.category.toLowerCase().includes(query.toLowerCase()))
			: commands
	);

	onMount(() => {
		requestAnimationFrame(() => inputEl?.focus());
	});

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') { open = false; return; }
		if (e.key === 'ArrowDown') { selectedIdx = Math.min(selectedIdx + 1, filtered.length - 1); e.preventDefault(); }
		if (e.key === 'ArrowUp') { selectedIdx = Math.max(selectedIdx - 1, 0); e.preventDefault(); }
		if (e.key === 'Enter' && filtered[selectedIdx]) {
			executeCommand(filtered[selectedIdx]);
		}
	}

	function executeCommand(cmd: typeof commands[0]) {
		const navModules = ['dashboard', 'spreadsheet', 'query', 'pipelines', 'datalab', 'visualizations', 'search'];
		if (navModules.includes(cmd.id)) {
			onselect(cmd.id);
		}
		open = false;
	}

	$effect(() => {
		void query;
		selectedIdx = 0;
	});
</script>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="palette-backdrop" onclick={() => open = false}></div>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="palette glass-strong" onkeydown={handleKeydown}>
		<div class="palette-input-wrap">
			<span class="palette-icon">⊙</span>
			<input
				bind:this={inputEl}
				class="palette-input"
				placeholder="Type a command or search…"
				bind:value={query}
			/>
			<kbd class="palette-kbd">ESC</kbd>
		</div>
		<div class="palette-results">
			{#each filtered as cmd, i}
				{@const showCategory = i === 0 || cmd.category !== filtered[i - 1].category}
				{#if showCategory}
					<div class="palette-category">{cmd.category}</div>
				{/if}
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<!-- svelte-ignore a11y_interactive_supports_focus -->
				<div
					class="palette-item"
					class:selected={selectedIdx === i}
					onclick={() => executeCommand(cmd)}
					onmouseenter={() => selectedIdx = i}
					role="option"
					aria-selected={selectedIdx === i}
					tabindex="-1"
				>
					<span class="palette-item-icon">{cmd.icon}</span>
					<span class="palette-item-label">{cmd.label}</span>
					{#if cmd.kbd}
						<kbd class="palette-item-kbd">{cmd.kbd}</kbd>
					{/if}
				</div>
			{/each}
			{#if filtered.length === 0}
				<div class="palette-empty">No commands found</div>
			{/if}
		</div>
		<div class="palette-footer">
			<span>↑↓ Navigate</span>
			<span>↵ Select</span>
			<span>Esc Close</span>
		</div>
	</div>
{/if}

<style>
	.palette-backdrop {
		position: fixed; inset: 0; z-index: 200;
		background: rgba(0, 0, 0, 0.6);
		backdrop-filter: blur(4px);
		animation: fadeIn 0.15s ease;
	}
	.palette {
		position: fixed; top: 20%; left: 50%; transform: translateX(-50%);
		width: 560px; max-height: 480px;
		border-radius: var(--nx-radius-xl);
		z-index: 210;
		display: flex; flex-direction: column;
		overflow: hidden;
		animation: fadeIn 0.2s var(--nx-ease);
		box-shadow: var(--nx-shadow-lg), var(--nx-shadow-glow-lg);
	}

	.palette-input-wrap {
		display: flex; align-items: center; gap: 10px;
		padding: 14px 18px;
		border-bottom: 1px solid var(--nx-border);
	}
	.palette-icon { font-size: 1.1rem; color: var(--nx-text-muted); }
	.palette-input {
		flex: 1; background: transparent; border: none; outline: none;
		color: var(--nx-text-primary); font-size: 0.95rem; font-family: var(--nx-font-sans);
	}
	.palette-input::placeholder { color: var(--nx-text-muted); }
	.palette-kbd {
		padding: 2px 6px; font-size: 0.6rem;
		background: var(--nx-bg-hover); border: 1px solid var(--nx-border);
		border-radius: 4px; font-family: var(--nx-font-mono);
		color: var(--nx-text-muted);
	}

	.palette-results { flex: 1; overflow-y: auto; padding: 6px 0; }
	.palette-category {
		padding: 6px 18px; font-size: 0.68rem; color: var(--nx-text-muted);
		text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600;
	}
	.palette-item {
		display: flex; align-items: center; gap: 10px;
		padding: 9px 18px; cursor: pointer;
		transition: background var(--nx-duration-fast) var(--nx-ease);
	}
	.palette-item:hover, .palette-item.selected { background: var(--nx-accent-muted); }
	.palette-item-icon { font-size: 1rem; width: 22px; text-align: center; }
	.palette-item-label { flex: 1; font-size: 0.85rem; }
	.palette-item-kbd {
		padding: 2px 6px; font-size: 0.6rem;
		background: var(--nx-bg-tertiary); border: 1px solid var(--nx-border);
		border-radius: 4px; font-family: var(--nx-font-mono); color: var(--nx-text-muted);
	}

	.palette-empty { padding: 20px; text-align: center; color: var(--nx-text-muted); font-size: 0.85rem; }

	.palette-footer {
		display: flex; gap: 16px; padding: 8px 18px;
		border-top: 1px solid var(--nx-border);
		font-size: 0.68rem; color: var(--nx-text-muted); font-family: var(--nx-font-mono);
	}
</style>
