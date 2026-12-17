/** Shows spatial props with camera change handling in a working example. */

import { fixedDigits } from './source';
import type { createSpatialChart, SpatialCanvasOptions } from '@fae-suite/charts-spatial';
import { presentationOf, readChartAppearance } from '@fae-suite/charts-core';
import { colorProps } from './preview';
import type { ChartProps } from './props';

export function spatialProps(plot: HTMLElement, chart: ReturnType<typeof createSpatialChart>, options: SpatialCanvasOptions, props: ChartProps) {
  const degrees = (radians: number) => Math.round(radians * 180 / Math.PI);
  const radians = (angle: number) => angle * Math.PI / 180;
  const type = options.series[0]!.type;
  const { metrics } = readChartAppearance(plot);
  const theme = presentationOf(metrics);
  const apply = () => chart.setOptions(options);
  const metric = (title: string, token: string, initial: number, min: number, max: number, suffix = '') =>
    props.number(title, initial, { min, max }, value => {
      if (value === initial) plot.style.removeProperty('--chart-spatial-' + token);
      else plot.style.setProperty('--chart-spatial-' + token, value + suffix);
      chart.refreshTheme();
    });
  if (type === 'surface' || type === 'isosurface') {
    metric('Mesh opacity (%)', 'mesh-opacity', Math.round(theme.spatialMeshOpacity * 100), 0, 100, '%');
    metric('Surface seam (px)', 'surface-stroke-width', theme.spatialSurfaceStrokeWidth, 0, 4, 'px');
  } else if (type === 'column') {
    metric('Edge opacity (%)', 'mesh-opacity', Math.round(theme.spatialMeshOpacity * 100), 0, 100, '%');
    metric('Side shade (%)', 'column-shade', Math.round(theme.spatialColumnShade * 100), 0, 100, '%');
    metric('Cap highlight (%)', 'column-highlight', Math.round(theme.spatialColumnHighlight * 100), 0, 100, '%');
  } else if (type === 'vector') metric('Head width (%)', 'vector-head-ratio', theme.spatialVectorHeadRatio * 100, 0, 100, '%');
  props.section('Axes and grid');
  props.toggle('Legend', !!options.legend, legend => { options.legend = legend; apply(); });
  props.toggle('Grid', true, showGrid => { options.showGrid = showGrid; apply(); });
  props.toggle('Axes', true, showAxes => { options.showAxes = showAxes; apply(); });
  metric('Grid divisions', 'grid-divisions', theme.spatialGridDivisions, 1, 20);
  const viewport = chart.model.getViewport();
  for (const dimension of ['x', 'y', 'z'] as const) {
    const axis = (dimension + 'Axis') as 'xAxis' | 'yAxis' | 'zAxis';
    const original = options[axis];
    const label = dimension.toUpperCase();
    const { min, max } = viewport[dimension];
    const span = max - min;
    const step = 10 ** Math.floor(Math.log10(span / 10));
    const precision = Math.max(0, 1 - Math.round(Math.log10(step)));
    const lower = Number((Math.floor(min / step * 10) * step / 10).toFixed(precision));
    const upper = Number((Math.ceil(max / step * 10) * step / 10).toFixed(precision));
    const fixed = [{ key: 'fixed', values: [true] }];
    const fields = props.fields([
      { kind: 'number', key: 'ticks', label: label + ' ticks', value: original?.targetTickCount ?? theme.spatialGridDivisions, min: 2, max: 16 },
      { kind: 'select', key: 'digits', label: label + ' decimal places', value: null, choices: [null, 0, 1, 2, 3, 4], choiceLabels: { null: 'Automatic' } },
      { kind: 'toggle', key: 'fixed', label: label + ' bounds', value: false },
      { kind: 'number', key: 'min', label: label + ' minimum', value: lower, min: min - span * 2, max: min + span * 0.45, step, visibleWhen: fixed },
      { kind: 'number', key: 'max', label: label + ' maximum', value: upper, min: max - span * 0.45, max: max + span * 2, step, visibleWhen: fixed },
    ]);
    let prior = fields.read();
    fields.subscribe(() => {
      const next = fields.read();
      if (next === prior) return;
      prior = next;
      const digits = next.digits;
      options[axis] = {
        ...original, targetTickCount: Number(next.ticks),
        ...(typeof digits === 'number' && { format: fixedDigits(digits) }),
        ...(next.fixed && { min: Number(next.min), max: Number(next.max) }),
      };
      apply();
    });
  }
  props.section('Camera and interaction');
  metric('Padding (px)', 'padding', theme.spatialPadding, 0, 60, 'px');
  metric('Hit radius (px)', 'hit-radius', theme.spatialHitRadius, 1, 32, 'px');
  const initial = chart.model.getCamera();
  const azimuth = props.number("Rotation (°)", degrees(initial.azimuth), { min: -180, max: 180, step: 5 },
    (value) => chart.setCamera({ azimuth: radians(value) }));
  const elevation = props.number("Tilt (°)", degrees(initial.elevation), { min: -71, max: 71, step: 1 },
    (value) => chart.setCamera({ elevation: radians(value) }));
  const distance = props.number("Camera distance", initial.distance, { min: 2.4, max: 12, step: 0.2 },
    (value) => chart.setCamera({ distance: value }));
  options.onCameraChange = (camera) => {
    azimuth(((degrees(camera.azimuth) + 180) % 360 + 360) % 360 - 180);
    elevation(Math.max(-71, Math.min(71, degrees(camera.elevation))));
    distance(Math.round(camera.distance * 10) / 10);
  };
  chart.setOptions(options);
  props.toggle('Tooltips', true, (visible) => {
    options.tooltip = visible ? undefined : false;
    chart.setOptions(options);
  });
  props.toggle('Drag to rotate or pan', true, pan => {
    options.interaction = { ...options.interaction, pan };
    chart.setOptions(options);
  });
  props.toggle('Zoom gestures', true, zoom => {
    options.interaction = { ...options.interaction, zoom };
    chart.setOptions(options);
  });
  const colors: Record<string, string> = {};
  if (type === 'surface' || type === 'isosurface' || type === 'volume') {
    const ramp = type === 'volume' ? 'volume' : 'surface';
    colors['Gradient start'] = 'spatial-' + ramp + '-low';
    colors['Gradient end'] = 'spatial-' + ramp + '-high';
    if (type !== 'volume') colors.Mesh = 'spatial-surface-edge';
  } else if (type === 'waterfall') {
    colors['First slice'] = 'waterfall-start';
    colors['Last slice'] = 'waterfall-end';
  } else if (type === 'vector' || type === 'column') colors.Fill = 'spatial-' + type;
  else {
    colors['First series'] = 'accent';
    if (options.series.length > 1) colors['Second series'] = 'positive';
  }
  if (type === 'column') colors.Mesh = 'spatial-surface-edge';
  colorProps(plot, props, { ...colors, Hover: 'spatial-point-hover', Axes: 'spatial-axis', Grid: 'spatial-grid', Labels: 'spatial-tick-text', Titles: 'spatial-axis-title' });
}
