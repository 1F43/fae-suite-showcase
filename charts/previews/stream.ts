/** Shows how to configure stream with accessible label, series, and show grid. */

import { updateLevels } from './data/stream';
import { createCartesianChart } from '@fae-suite/charts-cartesian';
import { chartTheme, RenderColors } from '@fae-suite/charts-core';

export function stream(host: HTMLElement) {
  const canvas = host.ownerDocument.createElement('canvas');
  const context = canvas.getContext('2d')!;
  const colors = new RenderColors(host.ownerDocument, host);
  const history = 180;
  const stats = document.createElement('output');
  stats.className = 'chart-stream-counter';
  stats.setAttribute('aria-live', 'off');
  host.before(stats);
  let channels = 48, batch = 512, speed = 60, running = true, visible = true;
  let levels = new Float32Array(channels * 2);
  let column = context.createImageData(1, channels), second = context.createImageData(1, channels);
  let cursor = 0, phase = 0, updates = 0, paints = 0, frame = 0, last = 0, start = 0;
  let paintTime = 0;
  let left = colors.parse(chartTheme.positive), right = colors.parse(chartTheme.accent);
  canvas.width = history;
  const rightCanvas = host.ownerDocument.createElement('canvas');
  rightCanvas.width = history;
  rightCanvas.height = channels;
  const rightContext = rightCanvas.getContext('2d')!;
  canvas.height = channels;

  const chart = createCartesianChart(host, {
    accessibleLabel: 'Stereo signal levels and recent channel activity',
    series: [], xAxis: { min: 0, max: 1 }, yAxis: { min: 0, max: 1 },
    showGrid: false, showAxes: false, tooltip: false,
    interaction: { zoom: false, pan: false },
    paintOverlay({ context: ctx, layout, metrics, radius }) {
      const begin = performance.now();
      const width = layout.right - layout.left, height = layout.bottom - layout.top;
      const center = layout.left + width / 2, half = width / 4;
      const pitch = height / channels, gap = Math.min(metrics.axisLabelGap, pitch * 0.25);
      const draw = (src: number, count: number, x: number) => {
        if (!count) return;
        ctx.save();
        ctx.clipRect(x, layout.top, count * half / history, height);
        const w = half;
        ctx.drawImage(x < center ? canvas : rightCanvas, x - src * w / history, layout.top, w, height);
        ctx.restore();
      };
      draw(cursor, history - cursor, layout.left);
      draw(0, cursor, layout.left + (history - cursor) * half / history);
      draw(cursor, history - cursor, center + half);
      draw(0, cursor, center + half + (history - cursor) * half / history);
      const space = half - 2 * gap;
      for (let i = 0; i < channels; i++) {
        const y = layout.top + i * pitch + gap / 2;
        const a = levels[i * 2]! * space, b = levels[i * 2 + 1]! * space;
        ctx.drawRoundedRect(center - gap - a, y, a, pitch - gap, { fillColor: chartTheme.positive, radius });
        ctx.drawRoundedRect(center + gap, y, b, pitch - gap, { fillColor: chartTheme.accent, radius });
      }
      paints++;
      paintTime += performance.now() - begin;
    },
  });

  function tick(now: number) {
    frame = 0;
    if (!visible || !running || document.hidden) return;
    frame = requestAnimationFrame(tick);
    if (!start) start = now;
    const period = 1000 / speed;
    if (now - last < period - 0.5) return;
    last = now - last >= period * 2 ? now : last + period;
    phase += 0.035;
    updateLevels(levels, batch, phase);
    updates += batch;
    for (let i = 0; i < channels; i++) {
      const a = levels[i * 2]!, b = levels[i * 2 + 1]!;
      for (let j = 0; j < 3; j++) {
        column.data[i * 4 + j] = left[j]!;
        second.data[i * 4 + j] = right[j]!;
      }
      column.data[i * 4 + 3] = 255 * a * left[3];
      second.data[i * 4 + 3] = 255 * b * right[3];
    }
    rightContext.putImageData(second, cursor, 0);
    context.putImageData(column, cursor, 0);
    cursor = (cursor + 1) % history;
    chart.invalidate();
    const elapsed = now - start;
    if (elapsed >= 750) {
      stats.textContent = Math.round(updates * 1000 / elapsed).toLocaleString() + ' updates/s   ·   ' +
        Math.round(paints * 1000 / elapsed) + ' paints/s   ·   ' + (paintTime / Math.max(1, paints)).toFixed(2) + ' ms/paint';
      start = now;
      updates = paints = paintTime = 0;
    }
  }

  function resume() {
    cancelAnimationFrame(frame);
    start = last = updates = paints = paintTime = 0;
    if (running && visible && !document.hidden) frame = requestAnimationFrame(tick);
    if (!running) stats.textContent = 'Paused';
  }
  const observer = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting; resume(); });
  observer.observe(host);
  document.addEventListener('visibilitychange', resume);
  resume();
  return {
    channels(n: number) {
      channels = n;
      canvas.height = n;
      rightCanvas.height = n;
      column = context.createImageData(1, n);
      second = context.createImageData(1, n);
      levels = new Float32Array(n * 2);
      cursor = 0;
      chart.invalidate();
    },
    batch(n: number) { batch = n; },
    speed(n: number) { speed = n; },
    run(value: boolean) { running = value; resume(); },
    refreshTheme() {
      colors.clear();
      left = colors.parse(chartTheme.positive);
      right = colors.parse(chartTheme.accent);
      context.clearRect(0, 0, history, channels);
      rightContext.clearRect(0, 0, history, channels);
      chart.refreshTheme();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', resume);
      stats.remove();
      chart.dispose();
    },
  };
}
