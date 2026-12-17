/** Manages pointer movement, pointer gestures, and keyboard navigation for energy. */

import { NumericSeriesBuffer } from '@fae-suite/charts-core';
import { createCartesianPanes, type CartesianCanvasOptions } from '@fae-suite/charts-cartesian';
import { observeDocsTheme } from '@fae-suite/docs/example';
import { paneSplitter } from '../charts/previews/paneSplitter';
import { liveControl } from './live-control';

export function mount(host: HTMLElement) {
  host.innerHTML = `<div class="sample-heading chart-preview-heading"><h3>Linked series</h3><div data-live>Live</div></div>
    <div class="energy-plot"></div>`;
  const plot = host.querySelector<HTMLElement>('.energy-plot')!;
  const common = {
    interaction: { pan: true, zoom: true },
    showLinePoints: false, showCrosshair: true, showCrosshairLabels: true, showHoverPoints: true,
    crosshair: { snap: false },
    xAxis: { min: -55, max: 0, targetTickCount: host.clientWidth < 420 ? 4 : 6, format: (x: number) => Number(x.toFixed(1)) + 's' },
    yAxis: { min: 0, max: 100, targetTickCount: 4, format: (v: number) => String(Math.round(v)) },
  };
  const panes: CartesianCanvasOptions[] = [{
    ...common, accessibleLabel: 'Bar, area and line series', legend: true,
    series: [
      { id: 'bars', name: 'Bars', type: 'bar', color: 'var(--chart-scale-low)', data: [] },
      { id: 'area', name: 'Area', type: 'line', area: { baseline: 'domain-min' },
        interpolation: 'smooth', color: 'var(--chart-scale-high)', data: [] },
      { id: 'line', name: 'Line', type: 'line', interpolation: 'smooth', color: 'var(--chart-warm)', data: [] },
    ],
  }, {
    ...common, accessibleLabel: 'Linked area series in milliseconds',
    yAxis: { min: 0, max: 180, targetTickCount: 3, format: v => Math.round(v) + 'ms' },
    series: [{ id: 'delay', name: 'Latency', type: 'line', area: { baseline: 'domain-min' },
      color: 'var(--chart-scale-mid)', data: [] }],
  }];
  const view = createCartesianPanes(plot, { panes, ratios: [2, 1], splitter: paneSplitter });
  const history = 120;
  const limits = view.charts.map(({ model }) => model.subscribeViewport(() => {
    const viewport = model.getVisibleDomains();
    if (!viewport) return;
    const { x } = viewport;
    const span = Math.max(6, Math.min(history, x.max - x.min));
    const end = Math.min(0, Math.max(span - history, x.max));
    const start = end - span;
    view.charts.forEach(pane => {
      const bounds = pane.model.getVisibleDomains();
      if (!bounds) return;
      if (Math.abs(end - bounds.x.max) < 1e-6 && Math.abs(start - bounds.x.min) < 1e-6) return;
      pane.model.setInteractionDomains({ x: { min: start, max: end } });
      pane.invalidate();
    });
  }));
  const channels = ['bars', 'area', 'line', 'delay'].map((id, i) => {
    const isBar = id === 'bars';
    const step = isBar ? 2 : .5;
    const centerOffset = isBar ? step / 2 : 0;
    const xs = new Float64Array(history / step + (isBar ? 0 : 1));
    const ys = new Float64Array(xs.length);
    const buffer = new NumericSeriesBuffer(xs.length);
    const pane = i === 3 ? 1 : 0;
    const chart = view.charts[pane];
    const unbind = chart.model.bindNumericSeries(id, buffer, chart.invalidate);
    return { pane, step, centerOffset, xs, ys, buffer, dispose() { unbind(); buffer.dispose(); } };
  });
  let tick = 0, demand = 42, queue = 16, load = 37, hits = 71, delay = 31;
  const clamp = (v: number, max = 98) => Math.max(3, Math.min(max, v));
  const noise = () => Math.random() + Math.random() - 1;
  function sample() {
    if (Math.random() < .08) demand = 12 + Math.random() * 78;
    queue = clamp(queue * .81 + demand * .15 + noise() * 21 + (Math.random() < .05 ? 35 : 0));
    load = clamp(load * .74 + .26 * (demand + queue * .32) + noise() * 14);
    hits = clamp(hits * .8 + .2 * (93 - queue * .45) + noise() * 10 - (Math.random() < .05 ? 25 : 0));
    delay = clamp(delay * .33 + load * .41 + queue * .27 + noise() * 26 + (Math.random() < .065 ? 85 : 0), 175);
    const values = [queue, load, hits, delay];
    channels.forEach(({ ys, step }, i) => {
      if (tick % (step * 2)) return;
      const remaining = (history * 2 - tick) / (step * 2);
      if (remaining >= ys.length) return;
      if (remaining < 0) ys.copyWithin(0, 1);
      ys[ys.length - 1 - Math.max(0, remaining)] = Math.round(values[i]);
    });
    tick++;
  }
  let cursor: { index: number; x: number; y: number } | undefined;
  const tracking = new AbortController();
  const options = { signal: tracking.signal };
  const canvases = [...plot.querySelectorAll<HTMLCanvasElement>('.chart-pane canvas[role]')];
  const visible = canvases.map(() => true);
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const index = canvases.indexOf(entry.target as HTMLCanvasElement);
      if (entry.isIntersecting && !visible[index]) publish(index);
      visible[index] = entry.isIntersecting;
    }
  });
  canvases.forEach((canvas, index) => {
    visibility.observe(canvas);
    const clear = () => { cursor = undefined; };
    const track = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.buttons) return clear();
      cursor = { index, x: event.offsetX, y: event.offsetY };
    };
    canvas.addEventListener('pointermove', track, options);
    canvas.addEventListener('pointerup', track, options);
    canvas.addEventListener('pointerleave', clear, options);
    canvas.addEventListener('pointerdown', clear, options);
    canvas.addEventListener('keydown', clear, options);
  });
  let clock = 0;
  function publish(onlyPane?: number) {
    for (const { pane, xs, ys, step, centerOffset, buffer } of channels) {
      if (onlyPane === undefined ? visible[pane] === false : pane !== onlyPane) continue;
      const last = xs.length - 1;
      const offset = clock % step + centerOffset;
      for (let i = 0; i <= last; i++) xs[i] = (i - last) * step - offset;
      if (!centerOffset) xs[last] = 0;
      buffer.replace(xs, ys);
    }
    // Sliding timestamps retire the linked cursor key. Re-read both panes at the same pixel.
    if (cursor && visible[cursor.index]) {
      const chart = view.charts[cursor.index];
      if (!chart.model.getTooltipDatumSnapshot() && chart.model.setPointer(cursor.x, cursor.y)) chart.invalidateInteraction();
    }
  }
  for (let i = 0; i <= history * 2; i++) sample();
  publish();
  const cancel = liveControl(host, 0, elapsed => {
    const previous = Math.floor(clock * 2);
    clock += elapsed * .002;
    if (Math.floor(clock * 2) !== previous) sample();
    publish();
  });
  const stop = observeDocsTheme(view.refreshTheme);
  return () => {
    cancel(); stop();
    visibility.disconnect();
    tracking.abort();
    limits.forEach(unsubscribe => unsubscribe());
    channels.forEach(channel => channel.dispose());
    view.dispose();
  };
}
