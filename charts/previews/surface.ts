/** Shows how to configure surface with x axis. */

import { makeGrid } from './data/surface';
import dataset from './data/surface.ts?raw';
import { canvasSource, literal, expression } from './source';
import { readChartAppearance } from '@fae-suite/charts-core';
import { spatialProps } from './spatialProps';
import { createSpatialChart, surfaceSeries, type SpatialCanvasOptions } from '@fae-suite/charts-spatial';
import { chartExample, observeTheme } from './preview';
import { mountViewTools } from './viewTools';

const source = `import { createSpatialChart, surfaceSeries } from '@fae-suite/charts-spatial';
import '@fae-suite/charts-spatial/styles.css';
import { grid } from './data';

const surface = surfaceSeries('signal', 'Signal', grid, { mesh: true });
const chart = createSpatialChart(host, CHART_OPTIONS);

// On unmount
chart.dispose();`;

export function mount(host: HTMLElement) {
  return chartExample(host, 'Signal over scan area', source, (plot, _, props) => {
    let resolution = 29, wireframe = false, mesh = true, showVertices = false, pointSize = readChartAppearance(plot).metrics.pointRadius * 2;
    const series = () => [surfaceSeries('signal', 'Signal', makeGrid(resolution), { wireframe, mesh, pointSize, showVertices })];
    const options: SpatialCanvasOptions = { accessibleLabel: 'Signal over scan area', series: series(),
      xAxis: { title: 'Width' }, yAxis: { title: 'Depth' }, zAxis: { title: 'Signal' }, camera: { azimuth: 0.58, elevation: 0.58, distance: 5.4 } };
    const chart = createSpatialChart(plot, options);
    props.source(() => {
      props.files['data.ts'] = dataset + '\nexport const grid = makeGrid(' + resolution + ');';
      const code = source.replace('{ mesh: true }', literal({ wireframe, mesh, pointSize, showVertices }));
      return canvasSource(code, { ...options, series: [expression('surface')] }, chart.model.getCamera());
    });
    const update = () => { options.series = series(); chart.setOptions(options); };
    props.number('Samples per axis', resolution, { min: 7, max: 43, step: 2 }, value => { resolution = value; update(); });
    props.toggle('Mesh overlay', mesh, value => { mesh = value; update(); });
    props.number('Point diameter', pointSize, { min: 1, max: 16 }, value => { pointSize = value; update(); });
    props.toggle('Wireframe', wireframe, value => { wireframe = value; update(); });
    props.toggle('Show sampled points', showVertices, value => { showVertices = value; update(); });
    spatialProps(plot, chart, options, props);
    const stop = observeTheme(chart.refreshTheme, plot);
    const disposeTools = mountViewTools(plot, props, chart.tools, false);
    return () => { disposeTools(); stop(); chart.dispose(); };
  });
}
