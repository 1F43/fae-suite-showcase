/** Shows spatial series configured with magnitude, interpolation, and ID. */

import { points } from './data/spatialSeries';
import dataset from './data/spatialSeries.ts?raw';
import { canvasSource, expression } from './source';
import { createSpatialChart, type SpatialCanvasOptions } from '@fae-suite/charts-spatial';
import { readChartAppearance } from '@fae-suite/charts-core';
import { chartExample, observeTheme } from './preview';
import { mountViewTools } from './viewTools';
import { spatialProps } from './spatialProps';

export function mount(host: HTMLElement) {
  const line = host.dataset.example === 'line-3d';
  const title = line ? 'Flight path' : 'Station traffic';
  const data = points(line);
  const source = `import { createSpatialChart } from '@fae-suite/charts-spatial';
import '@fae-suite/charts-spatial/styles.css';
import { data } from './data';

const chart = createSpatialChart(host, CHART_OPTIONS);

// On unmount
chart.dispose();`;
  return chartExample(host, title, source, (plot, _, props) => {
    props.files['data.ts'] = dataset + '\nexport const data = ' + (line
      ? 'points(true);' : 'points(false).map(p => ({ ...p, magnitude: p.magnitude! }));');
    const { metrics } = readChartAppearance(plot);
    let interpolation: 'linear' | 'smooth' = 'smooth', showVertices = false;
    let lineWidth = metrics.lineWidth, pointSize = metrics.pointRadius * 2;
    const series = (): SpatialCanvasOptions['series'] => line
      ? [{ id: 'scan', name: title, type: 'line', data, interpolation, showVertices, lineWidth, pointSize }]
      : [{ id: 'scan', name: title, type: 'bubble', data: data.map(p => ({ ...p, magnitude: p.magnitude! })), pointSize }];
    const options: SpatialCanvasOptions = { accessibleLabel: title, legend: true, series: series() };
    const chart = createSpatialChart(plot, options);
    props.source(() => canvasSource(source, {
      ...options, series: options.series.map(item => ({ ...item, data: expression('data') })),
    }, chart.model.getCamera()));
    const apply = () => { options.series = series(); chart.setOptions(options); };
    if (line) {
      props.select<'linear' | 'smooth'>('Interpolation', interpolation,
        [{ label: 'Smooth', value: 'smooth' }, { label: 'Linear', value: 'linear' }],
        next => { interpolation = next; apply(); });
      props.number('Line width', lineWidth, { min: 1, max: 8 }, value => { lineWidth = value; apply(); });
      props.toggle('Show samples', false, value => { showVertices = value; apply(); });
    }
    props.number('Point diameter', pointSize, { min: 2, max: 14 }, value => { pointSize = value; apply(); });
    spatialProps(plot, chart, options, props);
    const stop = observeTheme(chart.refreshTheme, plot);
    const dispose = mountViewTools(plot, props, chart.tools, false);
    return () => { dispose(); stop(); chart.dispose(); };
  });
}
