// NexusGrid — Reactive Stores (Svelte 5 Runes)
import type { User, Notification, SystemMetrics, Workflow, WorkflowStep } from './types';

// ── Current User ──
export const currentUser: User = $state({
	id: 'user-1',
	name: 'Vedant',
	email: 'vedant@nexusgrid.io',
	avatar: '',
	color: '#6366f1',
	role: 'admin'
});

// ── Simulated Other Users ──
export const collaborators: User[] = $state([
	{ id: 'user-2', name: 'Aria Chen', email: 'aria@nexusgrid.io', avatar: '', color: '#06b6d4', role: 'editor' },
	{ id: 'user-3', name: 'Marcus Liu', email: 'marcus@nexusgrid.io', avatar: '', color: '#10b981', role: 'editor' },
	{ id: 'user-4', name: 'Zara Patel', email: 'zara@nexusgrid.io', avatar: '', color: '#f59e0b', role: 'viewer' },
]);

// ── UI State ──
export let sidebarCollapsed = $state(false);
export let activeModule = $state('dashboard');
export let commandPaletteOpen = $state(false);
export let searchQuery = $state('');

// ── Notifications ──
export const notifications: Notification[] = $state([
	{ id: '1', type: 'info', title: 'Pipeline Completed', message: 'ETL workflow "Q4 Revenue Import" finished successfully.', timestamp: Date.now() - 300000, read: false, action: { label: 'View', href: '/pipelines' } },
	{ id: '2', type: 'success', title: 'New Dataset', message: 'Sales_2024.csv uploaded and indexed (1.2M rows).', timestamp: Date.now() - 600000, read: false },
	{ id: '3', type: 'warning', title: 'Query Slow', message: 'Query #4821 exceeded 5s threshold. Consider adding indexes.', timestamp: Date.now() - 1200000, read: true },
]);

// ── System Metrics (Live) ──
export const metrics: SystemMetrics = $state({
	cpu: 34,
	memory: 62,
	activeUsers: 47,
	queryRate: 1240,
	latency: 23,
	uptime: 99.97
});

// ── Sample Workflows ──
export const workflows: Workflow[] = $state([
	{
		id: 'wf-1', name: 'Q4 Revenue ETL', description: 'Import, validate, and transform quarterly revenue data',
		status: 'completed', createdAt: Date.now() - 86400000, updatedAt: Date.now() - 3600000,
		steps: [
			{ id: 's1', name: 'Import CSV', type: 'import', status: 'completed', config: {}, progress: 100, inputRows: 0, outputRows: 125000, startTime: Date.now() - 7200000, endTime: Date.now() - 7100000 },
			{ id: 's2', name: 'Validate Schema', type: 'validate', status: 'completed', config: {}, progress: 100, inputRows: 125000, outputRows: 124850, startTime: Date.now() - 7100000, endTime: Date.now() - 7050000 },
			{ id: 's3', name: 'Transform Currencies', type: 'transform', status: 'completed', config: {}, progress: 100, inputRows: 124850, outputRows: 124850, startTime: Date.now() - 7050000, endTime: Date.now() - 6900000 },
			{ id: 's4', name: 'Filter Anomalies', type: 'filter', status: 'completed', config: {}, progress: 100, inputRows: 124850, outputRows: 123200, startTime: Date.now() - 6900000, endTime: Date.now() - 6850000 },
			{ id: 's5', name: 'Send Report', type: 'notify', status: 'completed', config: {}, progress: 100, startTime: Date.now() - 6850000, endTime: Date.now() - 6840000 },
			{ id: 's6', name: 'Export to CockroachDB', type: 'export', status: 'completed', config: {}, progress: 100, inputRows: 123200, outputRows: 123200, startTime: Date.now() - 6840000, endTime: Date.now() - 6700000 },
		]
	},
	{
		id: 'wf-2', name: 'Real-Time Sensor Ingest', description: 'Stream IoT sensor data to QuestDB time-series',
		status: 'running', createdAt: Date.now() - 172800000, updatedAt: Date.now(),
		steps: [
			{ id: 's1', name: 'MQTT Subscribe', type: 'import', status: 'completed', config: {}, progress: 100, outputRows: 2400000 },
			{ id: 's2', name: 'Schema Validation', type: 'validate', status: 'completed', config: {}, progress: 100, inputRows: 2400000, outputRows: 2398500 },
			{ id: 's3', name: 'Normalize Units', type: 'transform', status: 'running', config: {}, progress: 67, inputRows: 2398500 },
			{ id: 's4', name: 'Aggregate 1-min', type: 'aggregate', status: 'pending', config: {}, progress: 0 },
			{ id: 's5', name: 'Write QuestDB', type: 'export', status: 'pending', config: {}, progress: 0 },
		]
	},
	{
		id: 'wf-3', name: 'ML Feature Pipeline', description: 'Prepare feature vectors for model training',
		status: 'draft', createdAt: Date.now() - 43200000, updatedAt: Date.now() - 43200000,
		steps: [
			{ id: 's1', name: 'Load Training Data', type: 'import', status: 'pending', config: {}, progress: 0 },
			{ id: 's2', name: 'Validate Features', type: 'validate', status: 'pending', config: {}, progress: 0 },
			{ id: 's3', name: 'Feature Engineering', type: 'transform', status: 'pending', config: {}, progress: 0 },
			{ id: 's4', name: 'Normalize & Scale', type: 'transform', status: 'pending', config: {}, progress: 0 },
			{ id: 's5', name: 'Export Vectors', type: 'export', status: 'pending', config: {}, progress: 0 },
		]
	}
]);

// Metric simulation
export function startMetricSimulation(): () => void {
	const interval = setInterval(() => {
		metrics.cpu = Math.max(5, Math.min(95, metrics.cpu + (Math.random() - 0.5) * 8));
		metrics.memory = Math.max(30, Math.min(90, metrics.memory + (Math.random() - 0.5) * 3));
		metrics.activeUsers = Math.max(10, Math.min(200, metrics.activeUsers + Math.floor((Math.random() - 0.5) * 6)));
		metrics.queryRate = Math.max(100, Math.min(5000, metrics.queryRate + Math.floor((Math.random() - 0.5) * 200)));
		metrics.latency = Math.max(5, Math.min(100, metrics.latency + (Math.random() - 0.5) * 10));
	}, 2000);
	return () => clearInterval(interval);
}
