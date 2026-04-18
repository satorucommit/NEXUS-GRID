// NexusGrid — CRDT Engine for collaborative editing
import { v4 as uuid } from 'uuid';
import type { CellValue, Presence } from './types';

export type VectorClock = Map<string, number>;

export interface CRDTCell {
	value: CellValue;
	clock: VectorClock;
	lastWriter: string;
	timestamp: number;
}

export interface CRDTOperation {
	id: string;
	type: 'set' | 'delete' | 'batch';
	key: string;
	value?: CellValue;
	clock: VectorClock;
	userId: string;
	timestamp: number;
}

export class SpreadsheetCRDT {
	private cells: Map<string, CRDTCell> = new Map();
	private localClock: VectorClock = new Map();
	private pendingOps: CRDTOperation[] = [];
	private userId: string;
	private version = 0;
	private onChangeCallbacks: Array<(ops: CRDTOperation[]) => void> = [];

	constructor(userId: string) {
		this.userId = userId;
		this.localClock.set(userId, 0);
	}

	static cellKey(row: number, col: number): string {
		return `${row}:${col}`;
	}

	static parseKey(key: string): { row: number; col: number } {
		const [row, col] = key.split(':').map(Number);
		return { row, col };
	}

	getCell(row: number, col: number): CellValue | undefined {
		return this.cells.get(SpreadsheetCRDT.cellKey(row, col))?.value;
	}

	getAllCells(): Map<string, CellValue> {
		const result = new Map<string, CellValue>();
		for (const [key, cell] of this.cells) result.set(key, cell.value);
		return result;
	}

	setCell(row: number, col: number, value: CellValue): CRDTOperation {
		const key = SpreadsheetCRDT.cellKey(row, col);
		this.incrementClock();
		const op: CRDTOperation = {
			id: uuid(), type: 'set', key, value,
			clock: new Map(this.localClock), userId: this.userId, timestamp: Date.now()
		};
		this.applyOperation(op);
		this.pendingOps.push(op);
		this.notifyChange([op]);
		return op;
	}

	deleteCell(row: number, col: number): CRDTOperation {
		const key = SpreadsheetCRDT.cellKey(row, col);
		this.incrementClock();
		const op: CRDTOperation = {
			id: uuid(), type: 'delete', key,
			clock: new Map(this.localClock), userId: this.userId, timestamp: Date.now()
		};
		this.applyOperation(op);
		this.pendingOps.push(op);
		this.notifyChange([op]);
		return op;
	}

	applyRemoteOperation(op: CRDTOperation): boolean {
		const existing = this.cells.get(op.key);
		if (existing) {
			if (op.timestamp < existing.timestamp) return false;
			if (op.timestamp === existing.timestamp && op.userId <= existing.lastWriter) return false;
		}
		this.applyOperation(op);
		this.mergeClock(op.clock);
		return true;
	}

	applyRemoteBatch(ops: CRDTOperation[]): CRDTOperation[] {
		const applied: CRDTOperation[] = [];
		for (const op of ops) {
			if (this.applyRemoteOperation(op)) applied.push(op);
		}
		if (applied.length > 0) this.notifyChange(applied);
		return applied;
	}

	flushPending(): CRDTOperation[] {
		const ops = [...this.pendingOps];
		this.pendingOps = [];
		return ops;
	}

	onChange(callback: (ops: CRDTOperation[]) => void): () => void {
		this.onChangeCallbacks.push(callback);
		return () => { this.onChangeCallbacks = this.onChangeCallbacks.filter(cb => cb !== callback); };
	}

	getVersion(): number { return this.version; }
	getCellCount(): number { return this.cells.size; }

	private applyOperation(op: CRDTOperation): void {
		if (op.type === 'set' && op.value) {
			this.cells.set(op.key, { value: op.value, clock: op.clock, lastWriter: op.userId, timestamp: op.timestamp });
		} else if (op.type === 'delete') {
			this.cells.delete(op.key);
		}
		this.version++;
	}

	private incrementClock(): void {
		const current = this.localClock.get(this.userId) || 0;
		this.localClock.set(this.userId, current + 1);
	}

	private mergeClock(remote: VectorClock): void {
		for (const [userId, tick] of remote) {
			const local = this.localClock.get(userId) || 0;
			this.localClock.set(userId, Math.max(local, tick));
		}
	}

	private notifyChange(ops: CRDTOperation[]): void {
		for (const cb of this.onChangeCallbacks) cb(ops);
	}
}

export class PresenceTracker {
	private presences: Map<string, Presence> = new Map();
	private listeners: Array<(p: Map<string, Presence>) => void> = [];
	private heartbeatInterval: ReturnType<typeof setInterval> | null = null;

	constructor(private userId: string, private staleTimeout = 30000) {}

	start(): void { this.heartbeatInterval = setInterval(() => this.pruneStale(), 5000); }
	stop(): void { if (this.heartbeatInterval) clearInterval(this.heartbeatInterval); }

	updateLocal(cursor: { row: number; col: number } | null): void {
		this.presences.set(this.userId, {
			userId: this.userId, cursor, selection: null, lastActive: Date.now(), isOnline: true
		});
		this.notify();
	}

	updateRemote(presence: Presence): void {
		if (presence.userId === this.userId) return;
		this.presences.set(presence.userId, { ...presence, lastActive: Date.now() });
		this.notify();
	}

	getOthers(): Presence[] {
		return [...this.presences.values()].filter(p => p.userId !== this.userId);
	}

	onUpdate(callback: (p: Map<string, Presence>) => void): () => void {
		this.listeners.push(callback);
		return () => { this.listeners = this.listeners.filter(l => l !== callback); };
	}

	private pruneStale(): void {
		const now = Date.now();
		let changed = false;
		for (const [id, p] of this.presences) {
			if (id !== this.userId && now - p.lastActive > this.staleTimeout) {
				this.presences.delete(id);
				changed = true;
			}
		}
		if (changed) this.notify();
	}

	private notify(): void {
		for (const l of this.listeners) l(new Map(this.presences));
	}
}
