<script lang="ts">
	import { onMount } from 'svelte';
	import { SpreadsheetCRDT, PresenceTracker } from '$lib/crdt';
	import { currentUser, collaborators } from '$lib/stores.svelte';
	import type { CellValue, Presence } from '$lib/types';

	const ROWS = 50;
	const COLS = 12;
	const COL_LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
	const COL_WIDTH = 120;
	const ROW_HEIGHT = 32;

	let crdt = new SpreadsheetCRDT(currentUser.id);
	let presence = new PresenceTracker(currentUser.id);

	let activeCell = $state<{ row: number; col: number } | null>(null);
	let editingCell = $state<{ row: number; col: number } | null>(null);
	let editValue = $state('');
	let otherCursors = $state<Presence[]>([]);
	let scrollTop = $state(0);
	let scrollLeft = $state(0);
	let cellsVersion = $state(0);

	// Virtual scrolling
	let containerEl: HTMLDivElement;
	const visibleRows = 20;
	const visibleCols = COLS;

	const userColors: Record<string, string> = {};
	collaborators.forEach(u => { userColors[u.id] = u.color; });
	userColors[currentUser.id] = currentUser.color;

	onMount(() => {
		// Seed some sample data
		const headers = ['Product', 'Region', 'Q1 Rev', 'Q2 Rev', 'Q3 Rev', 'Q4 Rev', 'Total', 'Growth %', 'Target', 'Status', 'Owner', 'Notes'];
		headers.forEach((h, i) => {
			crdt.setCell(0, i, { raw: h, type: 'text', format: { bold: true, bgColor: 'var(--nx-bg-hover)' } });
		});

		const products = ['Alpha Platform', 'Beta Suite', 'Gamma Engine', 'Delta Cloud', 'Epsilon AI'];
		const regions = ['North America', 'Europe', 'APAC'];
		const owners = ['Vedant', 'Aria', 'Marcus', 'Zara'];
		let row = 1;
		for (const product of products) {
			for (const region of regions) {
				const q1 = Math.round(Math.random() * 50000 + 10000);
				const q2 = Math.round(Math.random() * 50000 + 10000);
				const q3 = Math.round(Math.random() * 50000 + 10000);
				const q4 = Math.round(Math.random() * 50000 + 10000);
				const total = q1 + q2 + q3 + q4;
				const growth = (Math.random() * 40 - 10).toFixed(1);
				crdt.setCell(row, 0, { raw: product, type: 'text' });
				crdt.setCell(row, 1, { raw: region, type: 'text' });
				crdt.setCell(row, 2, { raw: q1.toLocaleString(), type: 'number' });
				crdt.setCell(row, 3, { raw: q2.toLocaleString(), type: 'number' });
				crdt.setCell(row, 4, { raw: q3.toLocaleString(), type: 'number' });
				crdt.setCell(row, 5, { raw: q4.toLocaleString(), type: 'number' });
				crdt.setCell(row, 6, { raw: total.toLocaleString(), type: 'number', format: { bold: true } });
				crdt.setCell(row, 7, { raw: `${growth}%`, type: 'text', format: { color: parseFloat(growth) >= 0 ? 'var(--nx-emerald)' : 'var(--nx-rose)' } });
				crdt.setCell(row, 8, { raw: Math.round(total * 1.1).toLocaleString(), type: 'number' });
				crdt.setCell(row, 9, { raw: parseFloat(growth) >= 10 ? 'On Track' : parseFloat(growth) >= 0 ? 'At Risk' : 'Behind', type: 'text' });
				crdt.setCell(row, 10, { raw: owners[Math.floor(Math.random() * owners.length)], type: 'text' });
				crdt.setCell(row, 11, { raw: '', type: 'text' });
				row++;
			}
		}
		cellsVersion++;

		// Simulate remote presence
		presence.start();
		const presenceInterval = setInterval(() => {
			collaborators.forEach((u, i) => {
				if (Math.random() > 0.3) {
					presence.updateRemote({
						userId: u.id,
						cursor: { row: Math.floor(Math.random() * 15) + 1, col: Math.floor(Math.random() * 8) },
						selection: null,
						lastActive: Date.now(),
						isOnline: true
					});
				}
			});
			otherCursors = presence.getOthers();
		}, 3000);

		// Simulate remote edits
		const editInterval = setInterval(() => {
			const remoteUser = collaborators[Math.floor(Math.random() * collaborators.length)];
			const r = Math.floor(Math.random() * 15) + 1;
			const c = Math.floor(Math.random() * 6) + 2;
			const val = Math.round(Math.random() * 50000 + 10000).toLocaleString();
			const op = {
				id: crypto.randomUUID(), type: 'set' as const, key: SpreadsheetCRDT.cellKey(r, c),
				value: { raw: val, type: 'number' as const } as CellValue,
				clock: new Map([[remoteUser.id, Date.now()]]),
				userId: remoteUser.id, timestamp: Date.now()
			};
			crdt.applyRemoteOperation(op);
			cellsVersion++;
		}, 5000);

		return () => {
			presence.stop();
			clearInterval(presenceInterval);
			clearInterval(editInterval);
		};
	});

	function getCellValue(row: number, col: number): CellValue | undefined {
		// Reference cellsVersion to trigger reactivity
		void cellsVersion;
		return crdt.getCell(row, col);
	}

	function handleCellClick(row: number, col: number) {
		if (editingCell) commitEdit();
		activeCell = { row, col };
		presence.updateLocal({ row, col });
	}

	function handleCellDblClick(row: number, col: number) {
		editingCell = { row, col };
		const cell = crdt.getCell(row, col);
		editValue = cell?.raw ?? '';
	}

	function commitEdit() {
		if (!editingCell) return;
		crdt.setCell(editingCell.row, editingCell.col, { raw: editValue, type: 'text' });
		cellsVersion++;
		editingCell = null;
		editValue = '';
	}

	function handleKeydown(e: KeyboardEvent) {
		if (editingCell) {
			if (e.key === 'Enter') { commitEdit(); e.preventDefault(); }
			else if (e.key === 'Escape') { editingCell = null; editValue = ''; }
			return;
		}
		if (!activeCell) return;
		let { row, col } = activeCell;
		switch (e.key) {
			case 'ArrowDown': row = Math.min(row + 1, ROWS - 1); break;
			case 'ArrowUp': row = Math.max(row - 1, 0); break;
			case 'ArrowRight': col = Math.min(col + 1, COLS - 1); break;
			case 'ArrowLeft': col = Math.max(col - 1, 0); break;
			case 'Enter': case 'F2': handleCellDblClick(row, col); e.preventDefault(); return;
			case 'Delete': case 'Backspace': crdt.deleteCell(row, col); cellsVersion++; return;
			default:
				if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
					editingCell = { row, col };
					editValue = e.key;
					e.preventDefault();
				}
				return;
		}
		activeCell = { row, col };
		presence.updateLocal({ row, col });
		e.preventDefault();
	}

	function getUserColor(userId: string): string {
		return userColors[userId] ?? '#6366f1';
	}

	function getUserName(userId: string): string {
		if (userId === currentUser.id) return currentUser.name;
		return collaborators.find(u => u.id === userId)?.name ?? 'Unknown';
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="spreadsheet-container animate-in">
	<div class="sheet-toolbar">
		<div class="toolbar-left">
			<span class="sheet-title">📊 Sales Revenue Analysis 2024</span>
			<span class="badge badge-emerald">● {collaborators.length + 1} editors</span>
			<span class="badge badge-cyan">v{crdt.getVersion()}</span>
		</div>
		<div class="toolbar-right">
			<span class="cell-ref mono">
				{#if activeCell}
					{COL_LABELS[activeCell.col]}{activeCell.row + 1}
				{/if}
			</span>
			<div class="toolbar-avatars">
				{#each collaborators as user}
					<div class="toolbar-avatar" style="background: {user.color}" title="{user.name} — editing">
						{user.name[0]}
					</div>
				{/each}
			</div>
		</div>
	</div>

	<div class="sheet-wrapper" bind:this={containerEl} onscroll={(e) => { scrollTop = (e.target as HTMLElement).scrollTop; scrollLeft = (e.target as HTMLElement).scrollLeft; }}>
		<div class="sheet" style="width: {COLS * COL_WIDTH + 50}px; height: {ROWS * ROW_HEIGHT + ROW_HEIGHT}px">
			<!-- Column headers -->
			<div class="col-headers" style="transform: translateX({-scrollLeft}px)">
				<div class="corner-cell"></div>
				{#each Array(COLS) as _, c}
					<div class="col-header" style="width: {COL_WIDTH}px" class:active-col={activeCell?.col === c}>
						{COL_LABELS[c]}
					</div>
				{/each}
			</div>

			<!-- Grid body -->
			<div class="grid-body">
				{#each Array(ROWS) as _, r}
					<div class="grid-row" style="height: {ROW_HEIGHT}px">
						<div class="row-header" class:active-row={activeCell?.row === r}>{r + 1}</div>
						{#each Array(COLS) as _, c}
							{@const cell = getCellValue(r, c)}
							{@const isActive = activeCell?.row === r && activeCell?.col === c}
							{@const isEditing = editingCell?.row === r && editingCell?.col === c}
							{@const remoteCursor = otherCursors.find(p => p.cursor?.row === r && p.cursor?.col === c)}
							<!-- svelte-ignore a11y_click_events_have_key_events -->
							<div
								class="grid-cell"
								class:active={isActive}
								class:editing={isEditing}
								class:has-value={!!cell?.raw}
								class:bold={cell?.format?.bold}
								class:remote-cursor={!!remoteCursor}
								style="width: {COL_WIDTH}px; {cell?.format?.color ? `color: ${cell.format.color};` : ''} {cell?.format?.bgColor ? `background: ${cell.format.bgColor};` : ''} {remoteCursor ? `--remote-color: ${getUserColor(remoteCursor.userId)};` : ''}"
								onclick={() => handleCellClick(r, c)}
								ondblclick={() => handleCellDblClick(r, c)}
								role="gridcell"
								tabindex="-1"
							>
								{#if isEditing}
									<!-- svelte-ignore a11y_autofocus -->
									<input
										class="cell-editor"
										bind:value={editValue}
										autofocus
										onblur={commitEdit}
									/>
								{:else}
									<span class="cell-text">{cell?.raw ?? ''}</span>
								{/if}
								{#if remoteCursor}
									<div class="remote-cursor-tag" style="background: {getUserColor(remoteCursor.userId)}">
										{getUserName(remoteCursor.userId)}
									</div>
								{/if}
							</div>
						{/each}
					</div>
				{/each}
			</div>
		</div>
	</div>

	<div class="sheet-statusbar">
		<span>{crdt.getCellCount()} cells</span>
		<span>•</span>
		<span>CRDT v{crdt.getVersion()}</span>
		<span>•</span>
		<span>{otherCursors.length} collaborator{otherCursors.length !== 1 ? 's' : ''} active</span>
	</div>
</div>

<style>
	.spreadsheet-container {
		display: flex; flex-direction: column; height: calc(100vh - var(--nx-header-height) - 40px);
		background: var(--nx-bg-elevated); border: 1px solid var(--nx-border);
		border-radius: var(--nx-radius-lg); overflow: hidden;
	}

	.sheet-toolbar {
		display: flex; justify-content: space-between; align-items: center;
		padding: 10px 16px; border-bottom: 1px solid var(--nx-border);
		background: var(--nx-bg-surface);
	}
	.toolbar-left { display: flex; align-items: center; gap: 10px; }
	.sheet-title { font-weight: 600; font-size: 0.9rem; }
	.toolbar-right { display: flex; align-items: center; gap: 12px; }
	.cell-ref { font-size: 0.8rem; color: var(--nx-accent); padding: 2px 8px; background: var(--nx-accent-muted); border-radius: 4px; }
	.toolbar-avatars { display: flex; }
	.toolbar-avatar {
		width: 24px; height: 24px; border-radius: 50%;
		display: flex; align-items: center; justify-content: center;
		font-size: 0.6rem; font-weight: 600; color: white;
		border: 2px solid var(--nx-bg-surface);
		margin-left: -6px;
	}

	.sheet-wrapper { flex: 1; overflow: auto; position: relative; }
	.sheet { position: relative; }

	.col-headers {
		display: flex; position: sticky; top: 0; z-index: 5;
		background: var(--nx-bg-tertiary);
		border-bottom: 1px solid var(--nx-border);
	}
	.corner-cell { width: 50px; height: 28px; flex-shrink: 0; border-right: 1px solid var(--nx-border); }
	.col-header {
		height: 28px; display: flex; align-items: center; justify-content: center;
		font-size: 0.72rem; font-weight: 600; color: var(--nx-text-tertiary);
		border-right: 1px solid var(--nx-border-subtle); flex-shrink: 0;
		text-transform: uppercase; letter-spacing: 0.05em;
	}
	.col-header.active-col { background: var(--nx-accent-muted); color: var(--nx-accent); }

	.grid-body { position: relative; }
	.grid-row { display: flex; border-bottom: 1px solid var(--nx-border-subtle); }
	.row-header {
		width: 50px; display: flex; align-items: center; justify-content: center;
		font-size: 0.72rem; color: var(--nx-text-muted); font-family: var(--nx-font-mono);
		background: var(--nx-bg-tertiary); border-right: 1px solid var(--nx-border);
		flex-shrink: 0; position: sticky; left: 0; z-index: 3;
	}
	.row-header.active-row { background: var(--nx-accent-muted); color: var(--nx-accent); }

	.grid-cell {
		height: 100%; display: flex; align-items: center;
		padding: 0 8px; font-size: 0.82rem; cursor: cell;
		border-right: 1px solid var(--nx-border-subtle);
		flex-shrink: 0; position: relative; overflow: hidden;
		transition: background var(--nx-duration-fast) var(--nx-ease);
	}
	.grid-cell:hover { background: rgba(99, 102, 241, 0.03); }
	.grid-cell.active {
		outline: 2px solid var(--nx-accent);
		outline-offset: -1px;
		background: rgba(99, 102, 241, 0.05);
		z-index: 2;
	}
	.grid-cell.editing { padding: 0; }
	.grid-cell.bold { font-weight: 600; }
	.grid-cell.remote-cursor {
		outline: 2px solid var(--remote-color, var(--nx-cyan));
		outline-offset: -1px;
		z-index: 1;
	}

	.cell-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.cell-editor {
		width: 100%; height: 100%; padding: 0 8px;
		background: var(--nx-bg-primary); color: var(--nx-text-primary);
		border: none; outline: none; font-size: 0.82rem;
		font-family: var(--nx-font-sans);
	}

	.remote-cursor-tag {
		position: absolute; top: -18px; left: -1px;
		padding: 1px 6px; font-size: 0.6rem; font-weight: 600;
		color: white; border-radius: 3px 3px 3px 0;
		white-space: nowrap; z-index: 10;
		pointer-events: none;
		animation: fadeIn 0.2s var(--nx-ease);
	}

	.sheet-statusbar {
		display: flex; align-items: center; gap: 8px;
		padding: 6px 16px; font-size: 0.72rem;
		color: var(--nx-text-muted); font-family: var(--nx-font-mono);
		background: var(--nx-bg-tertiary); border-top: 1px solid var(--nx-border);
	}
</style>
