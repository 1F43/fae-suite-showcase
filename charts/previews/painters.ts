/** Shows how to configure painters with fill color, closed, and stops. */

import { chartTheme, renderColorWithAlpha } from '@fae-suite/charts-core';
import type { CartesianPaintFrame, CustomSeriesFrame } from '@fae-suite/charts-cartesian';

export function distribution(frame: CustomSeriesFrame, spread: number, bands: number) {
  const { context, layout, yScale, xValues, yValues, start, end, metrics, radius } = frame;
  const slot = Math.abs(layout.xScale.toPixel(1) - layout.xScale.toPixel(0));
  const width = slot * 0.74;
  for (let i = start; i < end; i++) {
    const x = layout.xScale.toPixel(xValues[i]!), value = yValues[i]!;
    const ink = value >= (yValues[i - 1] ?? value) ? chartTheme.positive : chartTheme.accent;
    const step = spread / bands;
    for (let j = -bands; j <= bands; j++) {
      const y = yScale.toPixel(value + j * step);
      const height = Math.abs(y - yScale.toPixel(value + (j + 1) * step));
      const density = Math.exp(-3 * (j / bands) ** 2) * (0.82 + 0.18 * Math.sin(i + j));
      const w = width * density;
      const h = Math.max(height * 0.55, height - metrics.axisStrokeWidth);
      context.drawRoundedRect(x - w / 2, y - h / 2, w, h, {
        radius, fillColor: renderColorWithAlpha(ink, 0.25 + 0.75 * density),
      });
    }
    context.drawCircle(x, yScale.toPixel(value), metrics.pointRadius, {
      fillColor: chartTheme.text, strokeColor: chartTheme.background, strokeWidth: metrics.markStrokeWidth,
    });
  }
}

export function corridor(frame: CartesianPaintFrame, target: number, tolerance: number) {
  const { context, layout, metrics } = frame;
  const upper = [], lower = [], center = [];
  for (let i = 0; i <= 160; i++) {
    const t = 0.5 + 12 * i / 160;
    const x = layout.xScale.toPixel(t);
    const mid = target + 12 * Math.sin(t * 0.85 + 2.1);
    const band = tolerance * (1 + 0.35 * Math.cos(t * 1.9));
    upper.push({ x, y: layout.yScale.toPixel(mid + band) });
    lower.push({ x, y: layout.yScale.toPixel(mid - band) });
    center.push({ x, y: layout.yScale.toPixel(mid) });
  }
  context.drawPath([...upper, ...lower.reverse()], {
    closed: true, fillColor: { kind: 'linear-gradient', x0: 0, y0: 0, x1: 1, y1: 0,
      stops: [chartTheme.auxiliary, chartTheme.positive, chartTheme.warning].map((ink, i) =>
        ({ offset: i / 2, color: renderColorWithAlpha(ink, 0.28) })) },
  });
  for (const points of [upper, lower])
    context.drawPath(points, { strokeColor: chartTheme.positive, strokeWidth: metrics.axisStrokeWidth, cap: 'round' });
  context.drawPath(center, { strokeColor: chartTheme.textMuted, strokeWidth: metrics.axisStrokeWidth, dash: metrics.gridDash });
}
