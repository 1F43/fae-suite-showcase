/** Connects stream and live for spectrum. */

import { createCartesianChart } from '@fae-suite/charts-cartesian';
import { chartTheme, RenderColors } from '@fae-suite/charts-core';
import { observeDocsTheme } from '@fae-suite/docs/example';
import { updateLevels } from '../../charts/previews/data/stream';
import { whileVisible } from '../live';

export function mount(host: HTMLElement) {
  host.innerHTML = '<div class="scope"><output aria-live="off">Stereo spectrum</output><div></div></div>';
  const stats = host.querySelector('output')!;
  const plot = host.querySelector<HTMLElement>('.scope > div')!;
  const bands = 48, samples = 512, history = 180;
  const levels = new Float32Array(bands * 2);
  const colors = new RenderColors(host.ownerDocument, host);
  const traces = [chartTheme.positive, chartTheme.accent].map(color => {
    const canvas = document.createElement('canvas');
    canvas.width = history;
    canvas.height = bands;
    const context = canvas.getContext('2d')!;
    return { canvas, context, image: context.createImageData(history, bands), color, rgba: colors.parse(color) };
  });
  let phase = 0, paints = 0;
  function sample(dt: number, publish = true) {
    phase += dt * .0021;
    updateLevels(levels, samples, phase);
    traces.forEach(({ context, image, rgba }, side) => {
      const pixels = image.data;
      pixels.copyWithin(0, 4);
      for (let i = 0; i < bands; i++) {
        const end = 4 * (i + 1) * history;
        pixels[end - 4] = rgba[0];
        pixels[end - 3] = rgba[1];
        pixels[end - 2] = rgba[2];
        pixels[end - 1] = 255 * rgba[3] * levels[2 * i + side];
      }
      if (publish) context.putImageData(image, 0, 0);
    });
  }
  for (let i = 0; i < history; i++) sample(1000 / 60, i === history - 1);
  const chart = createCartesianChart(plot, {
    accessibleLabel: 'Stereo signal levels and recent channel activity',
    series: [], xAxis: { min: 0, max: 1 }, yAxis: { min: 0, max: 1 },
    showAxes: false, showGrid: false, tooltip: false,
    paintOverlay({ context, layout, metrics, radius }) {
      const width = (layout.right - layout.left) / 4;
      const height = layout.bottom - layout.top;
      const center = layout.left + 2 * width;
      const pitch = height / bands, gap = Math.min(metrics.axisLabelGap, pitch / 4);
      traces.forEach(({ canvas, color }, side) => {
        context.drawImage(canvas, layout.left + side * width * 3, layout.top, width, height);
        for (let i = 0; i < bands; i++) {
          const size = levels[i * 2 + side] * (width - 2 * gap);
          const x = side ? center + gap : center - gap - size;
          context.drawRoundedRect(x, layout.top + i * pitch + gap / 2, size, pitch - gap, { fillColor: color, radius });
        }
      });
      paints++;
    },
  });
  const stop = whileVisible(host, () => {
    let start = performance.now(), last = start, updates = 0, frame = 0;
    paints = 0;
    function tick(now: number) {
      sample(Math.max(0, Math.min(100, now - last)));
      last = now;
      updates += samples;
      chart.invalidate();
      frame = requestAnimationFrame(tick);
      const elapsed = now - start;
      if (elapsed >= 1000) {
        stats.textContent = Math.round(updates * 1000 / elapsed).toLocaleString() + ' updates/s · ' +
          Math.round(paints * 1000 / elapsed) + ' paints/s';
        start = now;
        updates = paints = 0;
      }
    }
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); stats.textContent = 'Stereo spectrum'; };
  });
  const theme = observeDocsTheme(() => {
    colors.clear();
    for (const trace of traces) trace.rgba = colors.parse(trace.color);
    chart.refreshTheme();
  });
  return () => { stop(); theme(); chart.dispose(); };
}
