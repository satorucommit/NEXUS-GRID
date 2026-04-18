<script lang="ts">
	import { onMount } from 'svelte';

	let { color = '99, 102, 241' } = $props();
	let canvas: HTMLCanvasElement;
	let points: number[] = [];

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const w = canvas.width = canvas.offsetWidth * 2;
		const h = canvas.height = canvas.offsetHeight * 2;
		ctx.scale(2, 2);
		const dw = canvas.offsetWidth;
		const dh = canvas.offsetHeight;

		// Generate initial points
		for (let i = 0; i < 24; i++) {
			points.push(Math.random() * 0.6 + 0.2);
		}

		function draw() {
			if (!ctx) return;
			ctx.clearRect(0, 0, dw, dh);
			const step = dw / (points.length - 1);

			// Area fill
			ctx.beginPath();
			ctx.moveTo(0, dh);
			points.forEach((p, i) => {
				const x = i * step;
				const y = dh - p * dh;
				if (i === 0) ctx.lineTo(x, y);
				else {
					const prevX = (i - 1) * step;
					const prevY = dh - points[i - 1] * dh;
					const cpx = (prevX + x) / 2;
					ctx.bezierCurveTo(cpx, prevY, cpx, y, x, y);
				}
			});
			ctx.lineTo(dw, dh);
			ctx.closePath();
			const grad = ctx.createLinearGradient(0, 0, 0, dh);
			grad.addColorStop(0, `rgba(${color}, 0.15)`);
			grad.addColorStop(1, `rgba(${color}, 0.01)`);
			ctx.fillStyle = grad;
			ctx.fill();

			// Line
			ctx.beginPath();
			points.forEach((p, i) => {
				const x = i * step;
				const y = dh - p * dh;
				if (i === 0) ctx.moveTo(x, y);
				else {
					const prevX = (i - 1) * step;
					const prevY = dh - points[i - 1] * dh;
					const cpx = (prevX + x) / 2;
					ctx.bezierCurveTo(cpx, prevY, cpx, y, x, y);
				}
			});
			ctx.strokeStyle = `rgba(${color}, 0.6)`;
			ctx.lineWidth = 1.5;
			ctx.stroke();
		}

		draw();

		const interval = setInterval(() => {
			points.shift();
			points.push(Math.random() * 0.6 + 0.2);
			draw();
		}, 2000);

		return () => clearInterval(interval);
	});
</script>

<canvas bind:this={canvas} class="mini-chart"></canvas>

<style>
	.mini-chart { width: 100%; height: 100%; display: block; }
</style>
