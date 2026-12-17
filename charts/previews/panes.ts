/** Shows how to configure panes with x axis, y axis, and series. */

import { latency, traffic } from './data/panes';
import dataset from './data/panes.ts?raw';
import { createCartesianPanes, type CartesianCanvasOptions } from '@fae-suite/charts-cartesian';
import { chartExample, colorProps, observeTheme } from './preview';
import { paneSplitter } from './paneSplitter';
import { crosshairProps, interpolationProp, type Interpolation } from './props';
import { expression, literal } from './source';

export function mount(host: HTMLElement) {
  return chartExample(host, 'Service performance', '', (plot, _, props) => {
    props.files['data.ts'] = dataset;
    let grid = true, tooltip = true, pan = true, zoom = true, interpolation: Interpolation = 'smooth';
    let cursor = { showCrosshair: true, showCrosshairLabels: true };
    const rows = (): CartesianCanvasOptions[] => [latency, traffic].map((values, i) => ({
      ...cursor, showGrid: grid, showLinePoints: false, tooltip: tooltip ? undefined : false, interaction: { pan, zoom },
      xAxis: { min: -0.5, max: values.length - 0.5 },
      yAxis: { includeZero: true, targetTickCount: 4 },
      series: [{ id: i ? 'requests' : 'latency', name: i ? 'Requests/s' : 'Latency (ms)',
        type: i ? 'bar' : 'line', interpolation, color: i ? 'var(--chart-auxiliary)' : 'var(--chart-accent)',
        data: values }],
    }));
    const view = createCartesianPanes(plot, { panes: rows(), splitter: paneSplitter });
    props.source(() => `import { createCartesianPanes } from '@fae-suite/charts-cartesian';
import { createSplitter, SPLITTER_THICKNESS } from '@fae-suite/ui/dom';
import '@fae-suite/charts-cartesian/tooltip.css';
import { latency, traffic } from './data';

const view = createCartesianPanes(host, {
  splitter: (slot, control) => createSplitter(slot, { ...control, direction: 'horizontal', thickness: SPLITTER_THICKNESS * 2 }),
  panes: ${literal(rows().map((row, i) => ({
    ...row, xAxis: { ...row.xAxis, max: expression((i ? 'traffic' : 'latency') + '.length - 0.5') },
    series: row.series.map(item => ({ ...item, data: expression(i ? 'traffic' : 'latency') })),
  })), 1)},
});

// On unmount
view.dispose();`);
    const apply = () => rows().forEach((row, index) => view.setPane(index, row));
    interpolationProp(props, v => { interpolation = v; apply(); });
    props.toggle('Grid', grid, v => { grid = v; apply(); });
    props.toggle('Tooltips', tooltip, v => { tooltip = v; apply(); });
    crosshairProps(props, v => { cursor = v; apply(); });
    props.toggle('Drag to pan', pan, v => { pan = v; apply(); });
    props.toggle('Zoom gestures', zoom, v => { zoom = v; apply(); });
    colorProps(plot, props, { Latency: 'accent', Throughput: 'auxiliary' });
    const stop = observeTheme(view.refreshTheme, plot);
    return () => { stop(); view.dispose(); };
  });
}
