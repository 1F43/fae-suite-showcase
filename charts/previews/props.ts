/** Shows how to configure props with files, navigator, and samples. */

import { renderColorWithAlpha, type RenderPaint } from '@fae-suite/charts-core';
import type { CartesianLineSeries } from '@fae-suite/charts-cartesian';
import type { DocsProps } from '@fae-suite/docs/example';

export interface ChartProps extends DocsProps {
  files: Record<string, string>;
  source(read: () => string): void;
  navigator?: boolean;
  samples: ReturnType<typeof import('./samples').sampleInputs>;
  refreshSource(): void;
}

export interface AxisPresentation {
  xSide: 'top' | 'bottom';
  ySide: 'left' | 'right';
  reverseX: boolean;
  reverseY: boolean;
}

export function navigationProps(props: ChartProps, options: {
  interaction(next: { pan: boolean; zoom: boolean }): void;
  axes(next: AxisPresentation): void;
  placement?: Partial<AxisPresentation>;
}) {
  const gestures = { pan: true, zoom: true };
  const axes: AxisPresentation = { xSide: 'bottom', ySide: 'left', reverseX: false, reverseY: false, ...options.placement };
  props.toggle('Drag to pan', true, pan => { gestures.pan = pan; options.interaction({ ...gestures }); });
  props.toggle('Zoom gestures', true, zoom => { gestures.zoom = zoom; options.interaction({ ...gestures }); });
  props.select('X-axis position', axes.xSide, [{ value: 'top', label: 'Top' }, { value: 'bottom', label: 'Bottom' }],
    xSide => { axes.xSide = xSide; options.axes({ ...axes }); });
  props.select('Y-axis position', axes.ySide, [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }],
    ySide => { axes.ySide = ySide; options.axes({ ...axes }); });
  props.toggle('Reverse X-axis', axes.reverseX, reverseX => { axes.reverseX = reverseX; options.axes({ ...axes }); });
  props.toggle('Reverse Y-axis', axes.reverseY, reverseY => { axes.reverseY = reverseY; options.axes({ ...axes }); });
}

export function crosshairProps(props: ChartProps, change: (flags: { showCrosshair: boolean; showCrosshairLabels: boolean }) => void) {
  const flags = { showCrosshair: true, showCrosshairLabels: true };
  props.toggle('Crosshair', flags.showCrosshair, (value) => {
    flags.showCrosshair = value;
    change({ ...flags });
  });
  props.toggle('Crosshair labels', flags.showCrosshairLabels, (value) => {
    flags.showCrosshairLabels = value;
    change({ ...flags });
  });
}

export type Interpolation = NonNullable<CartesianLineSeries['interpolation']>;

export function interpolationProp(props: ChartProps, change: (value: Interpolation) => void) {
  props.select<Interpolation>('Interpolation', 'smooth', [
    { label: 'Linear', value: 'linear' }, { label: 'Smooth', value: 'smooth' },
    { label: 'Step before', value: 'step-before' }, { label: 'Step after', value: 'step-after' },
    { label: 'Step middle', value: 'step-middle' },
  ], change);
}

export function areaFillProps(props: ChartProps, initial: number, apply: (paint: RenderPaint) => void) {
  const fields = props.fields([
    { kind: 'select', key: 'mode', label: 'Area fill', value: 'Solid', choices: ['Solid', 'Vertical', 'Horizontal'],
      choiceLabels: { Vertical: 'Vertical gradient', Horizontal: 'Horizontal gradient' } },
    { kind: 'color', key: 'start', label: 'Fill start', value: 'var(--chart-accent)' },
    { kind: 'color', key: 'end', label: 'Fill end', value: 'var(--chart-scale-high)',
      visibleWhen: [{ key: 'mode', values: ['Vertical', 'Horizontal'] }] },
    { kind: 'number', key: 'opacity', label: 'Area opacity (%)', value: Math.round(initial * 100), min: 0, max: 100 },
  ]);
  fields.subscribe(() => {
    const { mode, start, end, opacity } = fields.read();
    const alpha = Number(opacity) / 100;
    const color = renderColorWithAlpha(String(start), alpha);
    apply(mode === 'Solid' ? color : {
      kind: 'linear-gradient', x0: 0, y0: 0, x1: mode === 'Horizontal' ? 1 : 0, y1: mode === 'Horizontal' ? 0 : 1,
      stops: [{ offset: 0, color }, { offset: 1, color: renderColorWithAlpha(String(end), alpha) }],
    });
  });
}
