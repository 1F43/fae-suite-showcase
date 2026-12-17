/** Shows how to configure line with accessible label, legend, and show crosshair. */

import { requests, baseline } from './data/line';
import dataset from './data/line.ts?raw';
import { canvasSource, expression } from './source';
import { areaFillProps, interpolationProp } from './props';
import { presentationOf, readChartAppearance } from '@fae-suite/charts-core';
import { createCartesianChart, type CartesianCanvasOptions, type CartesianLineSeries } from "@fae-suite/charts-cartesian";
import { chartExample, colorProps, observeTheme } from "./preview";
import { crosshairProps, navigationProps } from "./props";
import { mountViewTools } from './viewTools';

const source = `import { createCartesianChart } from '@fae-suite/charts-cartesian';
import '@fae-suite/charts-cartesian/tooltip.css';
import { requests, baseline } from './data';

const chart = createCartesianChart(host, CHART_OPTIONS);

// On unmount
chart.dispose();`;

export function mount(host: HTMLElement) {
  const filled = host.dataset.example === "area";
  return chartExample(host, "Requests per minute", source, (plot, _, props) => {
    props.files['data.ts'] = filled ? dataset.split('export const baseline')[0] : dataset;
    const { metrics } = readChartAppearance(plot);
    const options: CartesianCanvasOptions = {
      accessibleLabel: "Requests per minute",
      legend: !filled,
      showCrosshair: true,
      showCrosshairLabels: true,
      xAxis: { title: "Minute", targetTickCount: 6 },
      yAxis: { title: "Requests", targetTickCount: 5 },
      interaction: { pan: true, zoom: true },
      series: filled ? [
        { id: "current", name: "Requests", data: requests, color: "var(--chart-accent)",
          area: { baseline: "domain-min" } },
      ] : [
        { id: "current", name: "Current", data: requests, color: "var(--chart-accent)" },
        { id: "baseline", name: "Baseline", data: baseline, color: "var(--chart-positive)", lineDash: metrics.comparisonDash },
      ],
    };
    const chart = createCartesianChart(plot, options);
    const patch = (change: Partial<CartesianCanvasOptions>) => {
      Object.assign(options, change);
      chart.setOptions(options);
    };
    props.source(() => canvasSource(source.replace('requests, baseline', filled ? 'requests' : 'requests, baseline'), {
      ...options, series: options.series.map(item => ({ ...item, data: expression(item.id === 'current' ? 'requests' : 'baseline') })),
    }));
    props.number('Line width', metrics.lineWidth, { min: 1, max: 10 }, lineWidth =>
      patch({ series: options.series.map(series => ({ ...series, lineWidth })) }));
    props.toggle('Axes', true, showAxes => patch({ showAxes }));
    props.toggle('Hover points', true, showHoverPoints => patch({ showHoverPoints }));
    interpolationProp(props, (interpolation) => patch({ series: options.series.map(series => ({ ...(series as CartesianLineSeries), interpolation })) }));
    props.toggle('Point markers', false, (showLinePoints) => patch({ showLinePoints }));
    props.toggle('Legend', !filled, (legend) => patch({ legend }));
    if (filled) areaFillProps(props, presentationOf(metrics).areaOpacity, fill => {
      patch({ series: [{ ...(options.series[0] as CartesianLineSeries), area: { baseline: 'domain-min', fill } }] });
    });
    props.section('Axes and grid');
    props.number('X-axis ticks', 6, { min: 2, max: 16 }, targetTickCount =>
      patch({ xAxis: { ...options.xAxis, targetTickCount } }));
    props.number('Y-axis ticks', 5, { min: 2, max: 16 }, targetTickCount =>
      patch({ yAxis: { ...options.yAxis, targetTickCount } }));
    props.toggle('Include zero', false, includeZero => patch({ yAxis: { ...options.yAxis, includeZero } }));
    props.toggle('Grid', true, (showGrid) => patch({ showGrid }));
    props.section('Interaction');
    props.select('Hit testing', 'axis', [{ value: 'axis', label: 'Axis' }, { value: 'nearest', label: 'Nearest point' }],
      mode => patch({ interaction: { ...options.interaction, mode } }));
    props.toggle('Tooltips', true, (visible) => patch({ tooltip: visible ? undefined : false }));
    crosshairProps(props, patch);
    props.toggle('Snap to points', true, snap => patch({ crosshair: { ...options.crosshair, snap } }));
    props.toggle('Horizontal crosshair', true, horizontal => patch({ crosshair: { ...options.crosshair, horizontal } }));
    props.toggle('Crosshair X label', true, xLabel => patch({ crosshair: { ...options.crosshair, xLabel } }));
    props.toggle('Crosshair Y label', true, yLabel => patch({ crosshair: { ...options.crosshair, yLabel } }));
    navigationProps(props, { interaction: interaction => patch({ interaction: { ...options.interaction, ...interaction } }),
      axes: ({ xSide, ySide, reverseX, reverseY }) => patch({ xAxis: { ...options.xAxis, position: xSide, reverse: reverseX },
        yAxis: { ...options.yAxis, position: ySide, reverse: reverseY } }) });
    colorProps(plot, props, filled ? { Current: 'accent' } : { Current: 'accent', Baseline: 'positive' });
    const stop = observeTheme(() => {
      if (!filled) patch({ series: options.series.map(item => item.id === 'baseline'
        ? { ...item, lineDash: readChartAppearance(plot).metrics.comparisonDash } : item) });
      chart.refreshTheme();
    }, plot);
    const disposeTools = mountViewTools(plot, props, chart.tools);
    return () => { disposeTools(); stop(); chart.dispose(); };
  });
}
