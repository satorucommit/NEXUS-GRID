// NexusGrid — Data Processing Engine (Browser-side, simulating WASM)
// In production this would be a Rust WASM module compiled with wasm-pack

export interface DataRow {
	[key: string]: string | number | boolean | null;
}

export interface FilterSpec {
	column: string;
	operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains' | 'startsWith' | 'endsWith' | 'regex';
	value: string | number | boolean;
}

export interface AggregateSpec {
	column: string;
	fn: 'sum' | 'avg' | 'min' | 'max' | 'count' | 'countDistinct' | 'stddev' | 'median';
	alias?: string;
}

export interface SortSpec {
	column: string;
	direction: 'asc' | 'desc';
}

export interface PivotSpec {
	rowFields: string[];
	colField: string;
	valueField: string;
	aggregation: 'sum' | 'avg' | 'count' | 'min' | 'max';
}

export interface LinearRegressionResult {
	slope: number;
	intercept: number;
	rSquared: number;
	predictions: number[];
}

export interface KMeansResult {
	centroids: number[][];
	assignments: number[];
	iterations: number;
}

export class DataEngine {
	private data: DataRow[] = [];

	load(data: DataRow[]): void {
		this.data = data;
	}

	getRowCount(): number {
		return this.data.length;
	}

	getData(): DataRow[] {
		return this.data;
	}

	filter(specs: FilterSpec[]): DataRow[] {
		return this.data.filter(row => {
			return specs.every(spec => {
				const val = row[spec.column];
				switch (spec.operator) {
					case 'eq': return val === spec.value;
					case 'neq': return val !== spec.value;
					case 'gt': return typeof val === 'number' && val > (spec.value as number);
					case 'gte': return typeof val === 'number' && val >= (spec.value as number);
					case 'lt': return typeof val === 'number' && val < (spec.value as number);
					case 'lte': return typeof val === 'number' && val <= (spec.value as number);
					case 'contains': return String(val).includes(String(spec.value));
					case 'startsWith': return String(val).startsWith(String(spec.value));
					case 'endsWith': return String(val).endsWith(String(spec.value));
					case 'regex': return new RegExp(String(spec.value)).test(String(val));
					default: return true;
				}
			});
		});
	}

	aggregate(data: DataRow[], specs: AggregateSpec[]): Record<string, number> {
		const result: Record<string, number> = {};
		for (const spec of specs) {
			const alias = spec.alias || `${spec.fn}_${spec.column}`;
			const values = data.map(r => Number(r[spec.column])).filter(v => !isNaN(v));
			switch (spec.fn) {
				case 'sum': result[alias] = values.reduce((a, b) => a + b, 0); break;
				case 'avg': result[alias] = values.reduce((a, b) => a + b, 0) / values.length; break;
				case 'min': result[alias] = Math.min(...values); break;
				case 'max': result[alias] = Math.max(...values); break;
				case 'count': result[alias] = values.length; break;
				case 'countDistinct': result[alias] = new Set(values).size; break;
				case 'stddev': {
					const mean = values.reduce((a, b) => a + b, 0) / values.length;
					result[alias] = Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length);
					break;
				}
				case 'median': {
					const sorted = [...values].sort((a, b) => a - b);
					const mid = Math.floor(sorted.length / 2);
					result[alias] = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
					break;
				}
			}
		}
		return result;
	}

	groupBy(data: DataRow[], groupCol: string, specs: AggregateSpec[]): DataRow[] {
		const groups = new Map<string, DataRow[]>();
		for (const row of data) {
			const key = String(row[groupCol] ?? 'null');
			if (!groups.has(key)) groups.set(key, []);
			groups.get(key)!.push(row);
		}
		const results: DataRow[] = [];
		for (const [key, rows] of groups) {
			const agg = this.aggregate(rows, specs);
			results.push({ [groupCol]: key, ...agg });
		}
		return results;
	}

	sort(data: DataRow[], specs: SortSpec[]): DataRow[] {
		return [...data].sort((a, b) => {
			for (const spec of specs) {
				const av = a[spec.column], bv = b[spec.column];
				const cmp = av === bv ? 0 : (av ?? '') < (bv ?? '') ? -1 : 1;
				if (cmp !== 0) return spec.direction === 'asc' ? cmp : -cmp;
			}
			return 0;
		});
	}

	pivot(data: DataRow[], spec: PivotSpec): DataRow[] {
		const pivotValues = [...new Set(data.map(r => String(r[spec.colField])))].sort();
		const groups = new Map<string, DataRow[]>();
		for (const row of data) {
			const key = spec.rowFields.map(f => String(row[f])).join('|');
			if (!groups.has(key)) groups.set(key, []);
			groups.get(key)!.push(row);
		}
		const results: DataRow[] = [];
		for (const [key, rows] of groups) {
			const result: DataRow = {};
			const keys = key.split('|');
			spec.rowFields.forEach((f, i) => { result[f] = keys[i]; });
			for (const pv of pivotValues) {
				const pvRows = rows.filter(r => String(r[spec.colField]) === pv);
				const values = pvRows.map(r => Number(r[spec.valueField])).filter(v => !isNaN(v));
				switch (spec.aggregation) {
					case 'sum': result[pv] = values.reduce((a, b) => a + b, 0); break;
					case 'avg': result[pv] = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0; break;
					case 'count': result[pv] = values.length; break;
					case 'min': result[pv] = values.length ? Math.min(...values) : 0; break;
					case 'max': result[pv] = values.length ? Math.max(...values) : 0; break;
				}
			}
			results.push(result);
		}
		return results;
	}

	linearRegression(xCol: string, yCol: string, data?: DataRow[]): LinearRegressionResult {
		const rows = data || this.data;
		const xs = rows.map(r => Number(r[xCol])).filter(v => !isNaN(v));
		const ys = rows.map(r => Number(r[yCol])).filter(v => !isNaN(v));
		const n = Math.min(xs.length, ys.length);
		let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0, sumYY = 0;
		for (let i = 0; i < n; i++) {
			sumX += xs[i]; sumY += ys[i];
			sumXY += xs[i] * ys[i]; sumXX += xs[i] * xs[i]; sumYY += ys[i] * ys[i];
		}
		const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
		const intercept = (sumY - slope * sumX) / n;
		const meanY = sumY / n;
		const ssTot = ys.reduce((s, y) => s + (y - meanY) ** 2, 0);
		const ssRes = ys.reduce((s, y, i) => s + (y - (slope * xs[i] + intercept)) ** 2, 0);
		const rSquared = ssTot === 0 ? 0 : 1 - ssRes / ssTot;
		const predictions = xs.map(x => slope * x + intercept);
		return { slope, intercept, rSquared, predictions };
	}

	kMeansClustering(columns: string[], k: number, maxIter = 100, data?: DataRow[]): KMeansResult {
		const rows = data || this.data;
		const points = rows.map(r => columns.map(c => Number(r[c]) || 0));
		const dim = columns.length;
		// Initialize centroids randomly
		const centroids = Array.from({ length: k }, () => {
			const idx = Math.floor(Math.random() * points.length);
			return [...points[idx]];
		});
		let assignments = new Array(points.length).fill(0);
		let iterations = 0;
		for (let iter = 0; iter < maxIter; iter++) {
			iterations++;
			const newAssignments = points.map(p => {
				let minDist = Infinity, minIdx = 0;
				centroids.forEach((c, ci) => {
					const dist = c.reduce((s, v, d) => s + (v - p[d]) ** 2, 0);
					if (dist < minDist) { minDist = dist; minIdx = ci; }
				});
				return minIdx;
			});
			if (newAssignments.every((a, i) => a === assignments[i])) break;
			assignments = newAssignments;
			for (let ci = 0; ci < k; ci++) {
				const members = points.filter((_, i) => assignments[i] === ci);
				if (members.length === 0) continue;
				for (let d = 0; d < dim; d++) {
					centroids[ci][d] = members.reduce((s, m) => s + m[d], 0) / members.length;
				}
			}
		}
		return { centroids, assignments, iterations };
	}

	static parseCSV(text: string): { headers: string[]; rows: DataRow[] } {
		const lines = text.trim().split('\n');
		if (lines.length === 0) return { headers: [], rows: [] };
		const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
		const rows: DataRow[] = [];
		for (let i = 1; i < lines.length; i++) {
			const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
			const row: DataRow = {};
			headers.forEach((h, j) => {
				const v = values[j] ?? '';
				const num = Number(v);
				row[h] = v === '' ? null : !isNaN(num) && v !== '' ? num : v;
			});
			rows.push(row);
		}
		return { headers, rows };
	}

	static generateSampleData(rowCount: number): { headers: string[]; rows: DataRow[] } {
		const regions = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East'];
		const products = ['Alpha Platform', 'Beta Suite', 'Gamma Engine', 'Delta Cloud', 'Epsilon AI'];
		const statuses = ['Active', 'Pending', 'Completed', 'Cancelled'];
		const headers = ['id', 'date', 'region', 'product', 'revenue', 'quantity', 'cost', 'profit', 'status', 'satisfaction'];
		const rows: DataRow[] = [];
		const baseDate = new Date('2024-01-01').getTime();
		for (let i = 0; i < rowCount; i++) {
			const revenue = Math.round((Math.random() * 50000 + 1000) * 100) / 100;
			const cost = Math.round(revenue * (0.3 + Math.random() * 0.4) * 100) / 100;
			rows.push({
				id: i + 1,
				date: new Date(baseDate + Math.random() * 365 * 24 * 60 * 60 * 1000 * 2).toISOString().slice(0, 10),
				region: regions[Math.floor(Math.random() * regions.length)],
				product: products[Math.floor(Math.random() * products.length)],
				revenue, quantity: Math.floor(Math.random() * 500) + 1,
				cost, profit: Math.round((revenue - cost) * 100) / 100,
				status: statuses[Math.floor(Math.random() * statuses.length)],
				satisfaction: Math.round((Math.random() * 4 + 1) * 10) / 10
			});
		}
		return { headers, rows };
	}
}
