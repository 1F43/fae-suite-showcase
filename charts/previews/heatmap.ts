/** Shows how to configure heatmap with accessible label, x axis, and y axis. */

import { days, hours, cells } from './data/heatmap';
import dataset from './data/heatmap.ts?raw';
import { canvasSource, expression } from './source';
import { createHeatmapChart, type HeatmapCanvasOptions } from "@fae-suite/charts-cartesian/heatmap";
import { readChartAppearance } from "@fae-suite/charts-cartesian";
import { chartExample, colorProps, observeTheme, radiusProp } from "./preview";
import { crosshairProps, navigationProps } from "./props";
import { mountViewTools } from './viewTools';

const source = `import { createHeatmapChart } from '@fae-suite/charts-cartesian/heatmap';
import '@fae-suite/charts-cartesian/tooltip.css';
import { days, hours, cells } from './data';

const chart = createHeatmapChart(host, CHART_OPTIONS);

// On unmount
chart.dispose();`;

export function mount(host: HTMLElement) {
  return chartExample(host, "Support requests by weekday and hour", source, (plot, _, props) => {
    props.files['data.ts'] = dataset;
    const options: HeatmapCanvasOptions = {
      accessibleLabel: "Support requests by weekday and hour",
      xAxis: { categories: days },
      yAxis: { categories: hours },
      cells,
      colorScale: { min: 0, max: 100, colors: ['var(--chart-surface)', 'var(--chart-scale-low)', 'var(--chart-scale-high)'] },
      showCrosshair: true,
      showCrosshairLabels: true,
      interaction: { pan: true, zoom: true },
    };
    const chart = createHeatmapChart(plot, options);
    const patch = (next: Partial<HeatmapCanvasOptions>) => { Object.assign(options, next); chart.setOptions(options); };
    props.source(() => canvasSource(source, { ...options, cells: expression('cells'),
      xAxis: { ...options.xAxis, categories: expression('days') },
      yAxis: { ...options.yAxis, categories: expression('hours') } }));
    colorProps(plot, props, { Low: 'surface', Middle: 'scale-low', High: 'scale-high' });
    const stop = observeTheme(chart.refreshTheme, plot);
    radiusProp(props, plot, chart.refreshTheme, 'Cell corners (px)');
    const { metrics } = readChartAppearance(plot);
    props.number('Cell border (px)', metrics.heatmapCellBorderWidth, { min: 0, max: 8, step: 0.5 },
      borderWidth => patch({ cell: { ...options.cell, borderWidth } }));
    props.number('Hover border (px)', metrics.markHoverStrokeWidth, { min: 0, max: 8, step: 0.5 },
      borderWidth => patch({ emphasis: { ...options.emphasis, borderWidth } }));
    props.number('Cell gap (px)', metrics.heatmapCellGap, { min: 0, max: 12 },
      (gap) => patch({ cell: { ...options.cell, gap } }));
    props.number('Color scale minimum', 0, { min: -50, max: 9 },
      min => patch({ colorScale: { ...options.colorScale, min } }));
    props.number('Color scale maximum', 100, { min: 10, max: 180, step: 5 },
      (max) => patch({ colorScale: { ...options.colorScale, max } }));
    props.toggle('Grid', true, showGrid => patch({ showGrid }));
    props.toggle('Tooltips', true, (visible) => patch({ tooltip: visible ? undefined : false }));
    crosshairProps(props, patch);
    navigationProps(props, { interaction: (interaction) => patch({ interaction }),
      axes: ({ xSide, ySide, reverseX, reverseY }) => patch({ xAxis: { ...options.xAxis, position: xSide, reverse: reverseX },
        yAxis: { ...options.yAxis, position: ySide, reverse: reverseY } }) });
    const disposeTools = mountViewTools(plot, props, chart.tools);
    return () => { disposeTools(); stop(); chart.dispose(); };
  });
}
