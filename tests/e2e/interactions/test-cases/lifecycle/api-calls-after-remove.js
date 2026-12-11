// Calls that invalidate the chart after chart.remove() must not schedule a paint
// of the disposed canvases (which throws "Object is disposed" every frame).

function generateData() {
	const res = [];
	const time = new Date(Date.UTC(2018, 0, 1, 0, 0, 0, 0));
	for (let i = 0; i < 100; ++i) {
		res.push({
			time: time.getTime() / 1000,
			value: i,
		});

		time.setUTCDate(time.getUTCDate() + 1);
	}
	return res;
}

function waitFrames(count) {
	return new Promise(resolve => {
		const step = remaining => {
			if (remaining === 0) {
				resolve();
				return;
			}
			requestAnimationFrame(() => step(remaining - 1));
		};
		step(count);
	});
}

const consoleErrors = [];
const originalConsoleError = console.error;
console.error = (...args) => {
	consoleErrors.push(args.map(String).join(' '));
	originalConsoleError.apply(console, args);
};

let chart;
let series;
let data;

function beforeInteractions(container) {
	chart = LightweightCharts.createChart(container);
	series = chart.addSeries(LightweightCharts.LineSeries);
	data = generateData();
	series.setData(data);

	return waitFrames(2);
}

function afterInitialInteractions() {
	chart.remove();

	const last = data[data.length - 1];
	series.update({ time: last.time, value: last.value + 1 });
	series.update({ time: last.time + 86400, value: last.value + 2 });
	series.applyOptions({ color: 'red' });
	chart.applyOptions({ layout: { textColor: 'red' } });
	chart.applyOptions({ rightPriceScale: { visible: false } });
	chart.resize(300, 300);
	chart.resize(320, 320, true);
	chart.timeScale().scrollToPosition(-10, false);

	return waitFrames(5);
}

function afterFinalInteractions() {
	if (consoleErrors.length > 0) {
		throw new Error(`Expected no console errors after remove(), got:\n${consoleErrors.join('\n')}`);
	}
}
