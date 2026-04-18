<script lang="ts">
	import { onMount } from 'svelte';
	import * as d3 from 'd3';

	let chartType = $state<'scatter' | 'bar' | 'line' | 'heatmap'>('scatter');
	// svelte-ignore non_reactive_update
	let scatterEl: HTMLDivElement;
	// svelte-ignore non_reactive_update
	let barEl: HTMLDivElement;
	// svelte-ignore non_reactive_update
	let lineEl: HTMLDivElement;
	// svelte-ignore non_reactive_update
	let heatmapEl: HTMLDivElement;
	// svelte-ignore non_reactive_update
	let webglCanvas: HTMLCanvasElement;
	let pointCount = $state(50000);
	let webglRendered = $state(false);
	let webglTime = $state(0);
	let mounted = $state(false);

	const regions = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East'];
	const products = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon'];
	const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

	onMount(() => {
		mounted = true;
		requestAnimationFrame(() => drawCurrent());
	});

	function drawCurrent() {
		if (!mounted) return;
		if (chartType === 'scatter' && scatterEl) drawScatter();
		else if (chartType === 'bar' && barEl) drawBar();
		else if (chartType === 'line' && lineEl) drawLine();
		else if (chartType === 'heatmap' && heatmapEl) drawHeatmap();
	}

	$effect(() => {
		if (mounted) {
			void chartType;
			requestAnimationFrame(() => drawCurrent());
		}
	});

	function drawScatter() {
		if (!scatterEl) return;
		scatterEl.innerHTML = '';
		const margin = { top: 20, right: 30, bottom: 40, left: 50 };
		const width = scatterEl.clientWidth - margin.left - margin.right;
		const height = 400 - margin.top - margin.bottom;

		const svg = d3.select(scatterEl).append('svg')
			.attr('width', width + margin.left + margin.right)
			.attr('height', height + margin.top + margin.bottom)
			.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

		const data = Array.from({ length: 200 }, () => ({
			revenue: Math.random() * 80000 + 5000,
			profit: Math.random() * 30000 - 5000,
			region: regions[Math.floor(Math.random() * regions.length)],
			size: Math.random() * 500 + 50
		}));

		const colorScale = d3.scaleOrdinal<string>()
			.domain(regions)
			.range(['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e']);

		const x = d3.scaleLinear().domain([0, 90000]).range([0, width]);
		const y = d3.scaleLinear().domain([-10000, 35000]).range([height, 0]);

		// Grid
		svg.selectAll('.grid-x').data(x.ticks(6)).enter().append('line')
			.attr('x1', (d: number) => x(d)).attr('x2', (d: number) => x(d)).attr('y1', 0).attr('y2', height)
			.attr('stroke', 'rgba(99,102,241,0.06)');
		svg.selectAll('.grid-y').data(y.ticks(6)).enter().append('line')
			.attr('x1', 0).attr('x2', width).attr('y1', (d: number) => y(d)).attr('y2', (d: number) => y(d))
			.attr('stroke', 'rgba(99,102,241,0.06)');

		// Axes
		svg.append('g').attr('transform', `translate(0,${height})`).call(d3.axisBottom(x).ticks(6).tickFormat(d3.format(',.0f')))
			.selectAll('text').attr('fill', '#5a6180').style('font-size', '10px');
		svg.append('g').call(d3.axisLeft(y).ticks(6).tickFormat(d3.format(',.0f')))
			.selectAll('text').attr('fill', '#5a6180').style('font-size', '10px');
		svg.selectAll('.domain, .tick line').attr('stroke', 'rgba(99,102,241,0.15)');

		// Points with animation
		svg.selectAll('circle').data(data).enter().append('circle')
			.attr('cx', d => x(d.revenue)).attr('cy', d => y(d.profit))
			.attr('r', 0)
			.attr('fill', d => colorScale(d.region) ?? '#6366f1')
			.attr('opacity', 0.6)
			.attr('stroke', d => colorScale(d.region) ?? '#6366f1')
			.attr('stroke-width', 1)
			.attr('stroke-opacity', 0.3)
			.transition().duration(800).delay((_, i) => i * 3)
			.attr('r', d => Math.sqrt(d.size) / 4 + 2);

		// Axis labels
		svg.append('text').attr('x', width / 2).attr('y', height + 35).attr('text-anchor', 'middle')
			.attr('fill', '#5a6180').style('font-size', '11px').text('Revenue ($)');
		svg.append('text').attr('transform', 'rotate(-90)').attr('x', -height / 2).attr('y', -40).attr('text-anchor', 'middle')
			.attr('fill', '#5a6180').style('font-size', '11px').text('Profit ($)');
	}

	function drawBar() {
		if (!barEl) return;
		barEl.innerHTML = '';
		const margin = { top: 20, right: 30, bottom: 60, left: 60 };
		const width = barEl.clientWidth - margin.left - margin.right;
		const height = 400 - margin.top - margin.bottom;

		const svg = d3.select(barEl).append('svg')
			.attr('width', width + margin.left + margin.right)
			.attr('height', height + margin.top + margin.bottom)
			.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

		const data = products.map(p => ({
			product: p,
			revenue: Math.round(Math.random() * 500000 + 100000),
			cost: Math.round(Math.random() * 300000 + 50000)
		}));

		const x = d3.scaleBand().domain(products).range([0, width]).padding(0.3);
		const y = d3.scaleLinear().domain([0, 600000]).range([height, 0]);

		svg.selectAll('.grid-y').data(y.ticks(6)).enter().append('line')
			.attr('x1', 0).attr('x2', width).attr('y1', (d: number) => y(d)).attr('y2', (d: number) => y(d))
			.attr('stroke', 'rgba(99,102,241,0.06)');

		svg.append('g').attr('transform', `translate(0,${height})`).call(d3.axisBottom(x))
			.selectAll('text').attr('fill', '#5a6180').style('font-size', '10px');
		svg.append('g').call(d3.axisLeft(y).ticks(6).tickFormat(d3.format(',.0s')))
			.selectAll('text').attr('fill', '#5a6180').style('font-size', '10px');
		svg.selectAll('.domain, .tick line').attr('stroke', 'rgba(99,102,241,0.15)');

		// Revenue bars
		svg.selectAll('.bar-rev').data(data).enter().append('rect')
			.attr('x', d => (x(d.product) ?? 0)).attr('y', height)
			.attr('width', x.bandwidth() / 2).attr('height', 0)
			.attr('fill', '#6366f1').attr('rx', 3)
			.transition().duration(600).delay((_, i) => i * 100)
			.attr('y', d => y(d.revenue)).attr('height', d => height - y(d.revenue));

		// Cost bars
		svg.selectAll('.bar-cost').data(data).enter().append('rect')
			.attr('x', d => (x(d.product) ?? 0) + x.bandwidth() / 2).attr('y', height)
			.attr('width', x.bandwidth() / 2).attr('height', 0)
			.attr('fill', '#06b6d4').attr('rx', 3)
			.transition().duration(600).delay((_, i) => i * 100 + 50)
			.attr('y', d => y(d.cost)).attr('height', d => height - y(d.cost));
	}

	function drawLine() {
		if (!lineEl) return;
		lineEl.innerHTML = '';
		const margin = { top: 20, right: 30, bottom: 40, left: 60 };
		const width = lineEl.clientWidth - margin.left - margin.right;
		const height = 400 - margin.top - margin.bottom;

		const svg = d3.select(lineEl).append('svg')
			.attr('width', width + margin.left + margin.right)
			.attr('height', height + margin.top + margin.bottom)
			.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

		const data = months.map((m, i) => ({
			month: m,
			revenue: 80000 + Math.sin(i * 0.5) * 30000 + Math.random() * 10000,
			target: 90000 + i * 3000
		}));

		const x = d3.scalePoint<string>().domain(months).range([0, width]).padding(0.5);
		const y = d3.scaleLinear().domain([40000, 160000]).range([height, 0]);

		svg.selectAll('.grid-y').data(y.ticks(6)).enter().append('line')
			.attr('x1', 0).attr('x2', width).attr('y1', (d: number) => y(d)).attr('y2', (d: number) => y(d))
			.attr('stroke', 'rgba(99,102,241,0.06)');

		svg.append('g').attr('transform', `translate(0,${height})`).call(d3.axisBottom(x))
			.selectAll('text').attr('fill', '#5a6180').style('font-size', '10px');
		svg.append('g').call(d3.axisLeft(y).ticks(6).tickFormat(d3.format(',.0s')))
			.selectAll('text').attr('fill', '#5a6180').style('font-size', '10px');
		svg.selectAll('.domain, .tick line').attr('stroke', 'rgba(99,102,241,0.15)');

		// Area
		const area = d3.area<typeof data[0]>().x(d => x(d.month) ?? 0).y0(height).y1(d => y(d.revenue)).curve(d3.curveMonotoneX);
		const defs = svg.append('defs');
		const gradient = defs.append('linearGradient').attr('id', 'areaGrad').attr('x1', '0%').attr('y1', '0%').attr('x2', '0%').attr('y2', '100%');
		gradient.append('stop').attr('offset', '0%').attr('stop-color', '#6366f1').attr('stop-opacity', 0.2);
		gradient.append('stop').attr('offset', '100%').attr('stop-color', '#6366f1').attr('stop-opacity', 0.01);
		svg.append('path').datum(data).attr('fill', 'url(#areaGrad)').attr('d', area);

		// Revenue line
		const line = d3.line<typeof data[0]>().x(d => x(d.month) ?? 0).y(d => y(d.revenue)).curve(d3.curveMonotoneX);
		const path = svg.append('path').datum(data).attr('fill', 'none').attr('stroke', '#6366f1').attr('stroke-width', 2.5).attr('d', line);
		const totalLength = (path.node() as SVGPathElement)?.getTotalLength() ?? 0;
		path.attr('stroke-dasharray', `${totalLength} ${totalLength}`).attr('stroke-dashoffset', totalLength)
			.transition().duration(1200).attr('stroke-dashoffset', 0);

		// Target line
		const targetLine = d3.line<typeof data[0]>().x(d => x(d.month) ?? 0).y(d => y(d.target)).curve(d3.curveMonotoneX);
		svg.append('path').datum(data).attr('fill', 'none').attr('stroke', '#f59e0b').attr('stroke-width', 1.5)
			.attr('stroke-dasharray', '6,4').attr('d', targetLine).attr('opacity', 0.6);

		// Dots
		svg.selectAll('.dot').data(data).enter().append('circle')
			.attr('cx', d => x(d.month) ?? 0).attr('cy', d => y(d.revenue))
			.attr('r', 0).attr('fill', '#6366f1').attr('stroke', '#0a0e1a').attr('stroke-width', 2)
			.transition().duration(400).delay((_, i) => 1000 + i * 50).attr('r', 4);
	}

	function drawHeatmap() {
		if (!heatmapEl) return;
		heatmapEl.innerHTML = '';
		const margin = { top: 20, right: 30, bottom: 60, left: 100 };
		const width = heatmapEl.clientWidth - margin.left - margin.right;
		const height = 400 - margin.top - margin.bottom;

		const svg = d3.select(heatmapEl).append('svg')
			.attr('width', width + margin.left + margin.right)
			.attr('height', height + margin.top + margin.bottom)
			.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

		const data: { region: string; month: string; value: number }[] = [];
		for (const r of regions) {
			for (const m of months) {
				data.push({ region: r, month: m, value: Math.random() * 100 });
			}
		}

		const x = d3.scaleBand().domain(months).range([0, width]).padding(0.05);
		const y = d3.scaleBand().domain(regions).range([0, height]).padding(0.05);
		const color = d3.scaleSequential(d3.interpolateViridis).domain([0, 100]);

		svg.append('g').attr('transform', `translate(0,${height})`).call(d3.axisBottom(x))
			.selectAll('text').attr('fill', '#5a6180').style('font-size', '10px');
		svg.append('g').call(d3.axisLeft(y))
			.selectAll('text').attr('fill', '#5a6180').style('font-size', '10px');
		svg.selectAll('.domain, .tick line').attr('stroke', 'rgba(99,102,241,0.15)');

		svg.selectAll('rect.hm').data(data).enter().append('rect')
			.attr('x', d => x(d.month) ?? 0).attr('y', d => y(d.region) ?? 0)
			.attr('width', x.bandwidth()).attr('height', y.bandwidth())
			.attr('fill', d => color(d.value)).attr('rx', 3)
			.attr('opacity', 0)
			.transition().duration(400).delay((_, i) => i * 8).attr('opacity', 0.85);
	}

	function renderWebGL() {
		if (!webglCanvas) return;
		const t0 = performance.now();
		const gl = webglCanvas.getContext('webgl2');
		if (!gl) return;

		const dpr = window.devicePixelRatio || 1;
		webglCanvas.width = webglCanvas.clientWidth * dpr;
		webglCanvas.height = webglCanvas.clientHeight * dpr;
		gl.viewport(0, 0, webglCanvas.width, webglCanvas.height);

		// Vertex shader
		const vsSource = `#version 300 es
			in vec2 a_position;
			in vec3 a_color;
			out vec3 v_color;
			void main() {
				gl_Position = vec4(a_position * 2.0 - 1.0, 0.0, 1.0);
				gl_PointSize = 2.0;
				v_color = a_color;
			}`;
		const fsSource = `#version 300 es
			precision mediump float;
			in vec3 v_color;
			out vec4 fragColor;
			void main() {
				vec2 coord = gl_PointCoord - vec2(0.5);
				if (length(coord) > 0.5) discard;
				fragColor = vec4(v_color, 0.7);
			}`;

		function createShader(gl: WebGL2RenderingContext, type: number, source: string) {
			const shader = gl.createShader(type)!;
			gl.shaderSource(shader, source);
			gl.compileShader(shader);
			return shader;
		}

		const vs = createShader(gl, gl.VERTEX_SHADER, vsSource);
		const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
		const program = gl.createProgram()!;
		gl.attachShader(program, vs);
		gl.attachShader(program, fs);
		gl.linkProgram(program);
		gl.useProgram(program);

		// Generate points
		const positions = new Float32Array(pointCount * 2);
		const colors = new Float32Array(pointCount * 3);
		const palette = [[0.39, 0.40, 0.95], [0.02, 0.71, 0.83], [0.06, 0.73, 0.50], [0.55, 0.36, 0.96], [0.96, 0.24, 0.37]];

		for (let i = 0; i < pointCount; i++) {
			const cluster = Math.floor(Math.random() * 5);
			const cx = 0.2 + (cluster % 3) * 0.3;
			const cy = 0.3 + Math.floor(cluster / 3) * 0.4;
			positions[i * 2] = cx + (Math.random() - 0.5) * 0.25;
			positions[i * 2 + 1] = cy + (Math.random() - 0.5) * 0.25;
			const c = palette[cluster];
			colors[i * 3] = c[0]; colors[i * 3 + 1] = c[1]; colors[i * 3 + 2] = c[2];
		}

		const posBuf = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
		gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
		const posLoc = gl.getAttribLocation(program, 'a_position');
		gl.enableVertexAttribArray(posLoc);
		gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

		const colBuf = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
		gl.bufferData(gl.ARRAY_BUFFER, colors, gl.STATIC_DRAW);
		const colLoc = gl.getAttribLocation(program, 'a_color');
		gl.enableVertexAttribArray(colLoc);
		gl.vertexAttribPointer(colLoc, 3, gl.FLOAT, false, 0, 0);

		gl.clearColor(0.024, 0.035, 0.078, 1.0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
		gl.drawArrays(gl.POINTS, 0, pointCount);

		webglTime = Math.round((performance.now() - t0) * 100) / 100;
		webglRendered = true;
	}
</script>

<div class="visualizations animate-in">
	<div class="viz-header">
		<h2>Data Visualizations</h2>
		<div class="viz-tabs">
			{#each [['scatter', '⊙ Scatter'], ['bar', '▥ Bar'], ['line', '〰 Line'], ['heatmap', '▦ Heatmap']] as [id, label]}
				<button class="tab-btn" class:active={chartType === id} onclick={() => { chartType = id as typeof chartType; }}>
					{label}
				</button>
			{/each}
		</div>
	</div>

	<div class="viz-grid">
		<!-- D3 Chart -->
		<div class="viz-card card">
			<div class="viz-card-header">
				<span class="viz-title">{chartType === 'scatter' ? 'Revenue vs Profit by Region' : chartType === 'bar' ? 'Product Revenue & Cost' : chartType === 'line' ? 'Monthly Revenue Trend' : 'Regional Performance Heatmap'}</span>
				<span class="badge badge-accent">D3.js</span>
			</div>
			<div class="chart-container">
				{#if chartType === 'scatter'}<div bind:this={scatterEl} class="chart-el"></div>{/if}
				{#if chartType === 'bar'}<div bind:this={barEl} class="chart-el"></div>{/if}
				{#if chartType === 'line'}<div bind:this={lineEl} class="chart-el"></div>{/if}
				{#if chartType === 'heatmap'}<div bind:this={heatmapEl} class="chart-el"></div>{/if}
			</div>
		</div>

		<!-- WebGL Renderer -->
		<div class="viz-card card">
			<div class="viz-card-header">
				<span class="viz-title">High-Performance WebGL Renderer</span>
				<div class="viz-badges">
					<span class="badge badge-violet">WebGL 2.0</span>
					{#if webglRendered}<span class="badge badge-emerald">{webglTime}ms</span>{/if}
				</div>
			</div>
			<div class="webgl-controls">
				<label class="qb-label" for="point-count-range">Point Count</label>
				<input id="point-count-range" type="range" min="1000" max="100000" step="1000" bind:value={pointCount} class="range-input" />
				<span class="mono point-count">{pointCount.toLocaleString()} points</span>
				<button class="btn btn-primary btn-sm" onclick={renderWebGL}>Render</button>
			</div>
			<canvas bind:this={webglCanvas} class="webgl-canvas"></canvas>
		</div>
	</div>
</div>

<style>
	.visualizations { display: flex; flex-direction: column; gap: 16px; }
	.viz-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
	.viz-header h2 { font-size: 1.1rem; }
	.viz-tabs { display: flex; gap: 2px; background: var(--nx-bg-elevated); border: 1px solid var(--nx-border); border-radius: var(--nx-radius-md); padding: 3px; }
	.tab-btn {
		padding: 6px 14px; border: none; background: transparent;
		color: var(--nx-text-secondary); font-size: 0.78rem; font-family: var(--nx-font-sans);
		cursor: pointer; border-radius: var(--nx-radius-sm); transition: all var(--nx-duration-fast) var(--nx-ease);
	}
	.tab-btn.active { background: var(--nx-accent-muted); color: var(--nx-accent-hover); font-weight: 600; }

	.viz-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
	.viz-card { padding: 18px; display: flex; flex-direction: column; gap: 12px; }
	.viz-card-header { display: flex; justify-content: space-between; align-items: center; }
	.viz-title { font-size: 0.9rem; font-weight: 600; }
	.viz-badges { display: flex; gap: 6px; }

	.chart-container { flex: 1; min-height: 400px; }
	.chart-el { width: 100%; height: 100%; }

	:global(.chart-el svg) { overflow: visible; }

	.webgl-controls { display: flex; align-items: center; gap: 10px; }
	.range-input { flex: 1; accent-color: var(--nx-accent); }
	.point-count { font-size: 0.78rem; color: var(--nx-accent); min-width: 100px; }
	.webgl-canvas {
		width: 100%; height: 400px;
		border-radius: var(--nx-radius-md);
		background: var(--nx-bg-primary);
		border: 1px solid var(--nx-border);
	}

	.badge-violet { background: var(--nx-violet-muted); color: var(--nx-violet); }

	@media (max-width: 1200px) { .viz-grid { grid-template-columns: 1fr; } }
</style>
