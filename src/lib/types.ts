// NexusGrid — Core Type Definitions

// ── User & Presence ──
export interface User {
	id: string;
	name: string;
	email: string;
	avatar: string;
	color: string;
	role: 'admin' | 'editor' | 'viewer';
}

export interface Presence {
	userId: string;
	cursor: { row: number; col: number } | null;
	selection: CellRange | null;
	lastActive: number;
	isOnline: boolean;
}

// ── Spreadsheet ──
export interface CellValue {
	raw: string;
	computed?: string | number;
	formula?: string;
	type: 'text' | 'number' | 'formula' | 'date' | 'boolean';
	format?: CellFormat;
}

export interface CellFormat {
	bold?: boolean;
	italic?: boolean;
	color?: string;
	bgColor?: string;
	align?: 'left' | 'center' | 'right';
	fontSize?: number;
}

export interface CellRange {
	startRow: number;
	startCol: number;
	endRow: number;
	endCol: number;
}

export interface CellEdit {
	id: string;
	row: number;
	col: number;
	value: CellValue;
	userId: string;
	timestamp: number;
	version: number;
}

export interface SpreadsheetState {
	id: string;
	name: string;
	cells: Map<string, CellValue>;
	columns: ColumnDef[];
	rowCount: number;
	version: number;
}

export interface ColumnDef {
	id: string;
	name: string;
	type: 'text' | 'number' | 'date' | 'boolean' | 'formula';
	width: number;
}

// ── Query Builder ──
export interface QueryNode {
	id: string;
	type: 'table' | 'join' | 'filter' | 'aggregate' | 'sort' | 'limit' | 'select';
	config: Record<string, unknown>;
	position: { x: number; y: number };
	connections: string[];
}

export interface QueryPipeline {
	id: string;
	name: string;
	nodes: QueryNode[];
	sql: string;
	lastExecuted?: number;
	resultCount?: number;
}

export interface QueryResult {
	columns: string[];
	rows: Record<string, unknown>[];
	executionTime: number;
	totalRows: number;
	truncated: boolean;
}

// ── Data Pipeline / Workflow ──
export type WorkflowStepType = 'import' | 'validate' | 'transform' | 'filter' | 'aggregate' | 'notify' | 'export';
export type WorkflowStepStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';

export interface WorkflowStep {
	id: string;
	name: string;
	type: WorkflowStepType;
	status: WorkflowStepStatus;
	config: Record<string, unknown>;
	progress: number;
	error?: string;
	startTime?: number;
	endTime?: number;
	inputRows?: number;
	outputRows?: number;
}

export interface Workflow {
	id: string;
	name: string;
	description: string;
	steps: WorkflowStep[];
	status: 'draft' | 'running' | 'completed' | 'failed' | 'paused';
	createdAt: number;
	updatedAt: number;
	schedule?: string;
}

// ── Visualization ──
export type ChartType = 'scatter' | 'bar' | 'line' | 'area' | 'heatmap' | 'treemap' | 'network';

export interface ChartConfig {
	type: ChartType;
	title: string;
	xAxis: string;
	yAxis: string;
	colorBy?: string;
	sizeBy?: string;
	data: Record<string, unknown>[];
}

// ── Search ──
export interface SearchResult {
	id: string;
	type: 'dataset' | 'query' | 'workflow' | 'cell';
	title: string;
	description: string;
	score: number;
	highlights: string[];
	metadata: Record<string, unknown>;
}

// ── Notifications ──
export interface Notification {
	id: string;
	type: 'info' | 'success' | 'warning' | 'error';
	title: string;
	message: string;
	timestamp: number;
	read: boolean;
	action?: { label: string; href: string };
}

// ── Navigation ──
export interface NavItem {
	id: string;
	label: string;
	icon: string;
	href: string;
	badge?: string | number;
	children?: NavItem[];
}

// ── Data Processing (WASM) ──
export interface DataColumn {
	name: string;
	type: 'string' | 'number' | 'date' | 'boolean';
	nullable: boolean;
	stats?: ColumnStats;
}

export interface ColumnStats {
	count: number;
	nullCount: number;
	uniqueCount: number;
	min?: number | string;
	max?: number | string;
	mean?: number;
	median?: number;
	stddev?: number;
	p25?: number;
	p75?: number;
}

export interface Dataset {
	id: string;
	name: string;
	columns: DataColumn[];
	rowCount: number;
	sizeBytes: number;
	createdAt: number;
	lastModified: number;
}

// ── System Metrics ──
export interface SystemMetrics {
	cpu: number;
	memory: number;
	activeUsers: number;
	queryRate: number;
	latency: number;
	uptime: number;
}
