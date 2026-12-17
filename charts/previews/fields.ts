/** Shows how to configure fields with volume and isosurface. */

import { canvasSource, literal, expression } from './source';
import { createSpatialChart, columnSeries, volumeSeries, vectorFieldSeries, isosurfaceSeries,
  type SpatialCanvasOptions, type SpatialSeries } from '@fae-suite/charts-spatial';
import { presentationOf, readChartAppearance } from '@fae-suite/charts-core';
import { chartExample, observeTheme, radiusProp } from './preview';
import { mountViewTools } from './viewTools';
import { spatialProps } from './spatialProps';
import { scalarGrid, columns, vectors } from './fieldData';
import samples from './fieldData.ts?raw';

const examples = {
  'columns-3d': ['Station load', 'columnSeries', 'columns'],
  volume: ['Density', 'volumeSeries', 'scalarGrid'],
  isosurface: ['Density boundary', 'isosurfaceSeries', 'scalarGrid'],
  'vector-field': ['Circulation', 'vectorFieldSeries', 'vectors'],
} as const;

export function mount(host: HTMLElement) {
  const id = host.dataset.example as keyof typeof examples;
  const [name, fn, factory] = examples[id];
  const scalar = id === 'volume' || id === 'isosurface';
  const generator = samples.split('export ').find(s => s.startsWith('function ' + factory + '('))!.trim();
  const source = `import { createSpatialChart, ${fn} } from '@fae-suite/charts-spatial';
import '@fae-suite/charts-spatial/styles.css';
import { data } from './data';

const chart = createSpatialChart(host, CHART_OPTIONS);

// On unmount
chart.dispose();`;
  return chartExample(host, name, source, (plot, _, props) => {
    const { metrics } = readChartAppearance(plot);
    const theme = presentationOf(metrics);
    let n = scalar ? 19 : 5, threshold = 0.18, level = 0.64, scale = 1.4, baseline = 0;
    let opacity = theme.spatialVolumeOpacity, radiusScale = theme.spatialVoxelRadius;
    let wireframe = false, mesh = false, showVertices = false, pointSize = metrics.pointRadius * 2, widthRatio = theme.barWidthRatio;
    let arrowSize = theme.spatialArrowSize, lineWidth = metrics.lineWidth;
    let renderer: 'auto' | 'gpu' | 'voxels' = 'auto', raySteps = theme.spatialRaySteps;
    let grid = scalar ? scalarGrid(n) : undefined;
    let cachedGrid = grid, cachedLevel = level;
    let volume = id === 'volume' ? volumeSeries('field', name, grid!) : undefined;
    let surface = id === 'isosurface' ? isosurfaceSeries('field', name, grid!, level) : undefined;
    const series = (): SpatialSeries => {
      if (id === 'columns-3d') return columnSeries('field', name, columns(n), { baseline, widthRatio, mesh });
      if (id === 'vector-field') return vectorFieldSeries('field', name, vectors(n), { scale, arrowSize, lineWidth });
      if (volume) {
        if (cachedGrid !== grid) volume = volumeSeries('field', name, cachedGrid = grid!);
        return { ...volume, threshold, opacity, radiusScale, renderer, raySteps };
      }
      if (cachedGrid !== grid || cachedLevel !== level)
        surface = isosurfaceSeries('field', name, cachedGrid = grid!, cachedLevel = level);
      return { ...surface!, mesh, wireframe, pointSize, showVertices };
    };
    const axis = { min: -1, max: 1 };
    const options: SpatialCanvasOptions = { accessibleLabel: name, series: [series()],
      ...(id === 'volume' && { xAxis: axis, yAxis: axis, zAxis: axis }) };
    const chart = createSpatialChart(plot, options);
    props.source(() => {
      props.files['data.ts'] = generator + '\n\nexport const data = ' + factory + '(' + n + ');';
      const settings = id === 'columns-3d' ? { baseline, widthRatio, mesh }
        : id === 'vector-field' ? { scale, arrowSize, lineWidth }
        : id === 'volume' ? { threshold, opacity, radiusScale, renderer, raySteps }
        : { mesh, wireframe, pointSize, showVertices };
      const series = fn + "('field', " + JSON.stringify(name) + ', data' +
        (id === 'isosurface' ? ', ' + level : '') + ', ' + literal(settings) + ')';
      return canvasSource(source, { ...options, series: [expression(series)] }, chart.model.getCamera());
    });
    const apply = () => { options.series = [series()]; chart.setOptions(options); };
    const number = (label: string, value: number, min: number, max: number, step: number, set: (next: number) => void) =>
      props.number(label, value, { min, max, step }, next => { set(next); apply(); });
    if (id === 'columns-3d') {
      props.toggle('Edge mesh', mesh, v => { mesh = v; apply(); });
      number('Column width (%)', Math.round(widthRatio * 100), 10, 100, 1, v => widthRatio = v / 100);
      number('Baseline', baseline, 0, 100, 5, v => baseline = v);
      radiusProp(props, plot, chart.refreshTheme, 'Column corners (px)');
    } else if (id === 'vector-field') {
      number('Vector scale', scale, 0.2, 3, 0.1, v => scale = v);
      number('Arrowhead size', arrowSize, 2, 18, 1, v => arrowSize = v);
      number('Line width', lineWidth, 1, 6, 1, v => lineWidth = v);
    } else if (id === 'volume') {
      props.select<'auto' | 'gpu' | 'voxels'>('Renderer', renderer, [
        { label: 'Automatic', value: 'auto' }, { label: 'GPU ray marching', value: 'gpu' }, { label: 'Voxel blending', value: 'voxels' },
      ], v => { renderer = v; apply(); });
      number('Ray steps per axis', raySteps, 16, 256, 8, v => raySteps = v);
      number('Minimum intensity', threshold, 0, 1, 0.02, v => threshold = v);
      number('Opacity (%)', Math.round(opacity * 100), 1, 100, 1, v => opacity = v / 100);
      number('Voxel radius (fallback)', radiusScale, 0.2, 1.6, 0.05, v => radiusScale = v);
    } else {
      number('Surface level', level, 0.1, 1, 0.02, v => level = v);
      props.toggle('Mesh overlay', mesh, v => { mesh = v; apply(); });
      number('Point diameter', pointSize, 1, 16, 1, v => pointSize = v);
      props.toggle('Wireframe', wireframe, v => { wireframe = v; apply(); });
      props.toggle('Show vertices', showVertices, v => { showVertices = v; apply(); });
    }
    props.number('Samples per axis', n, { min: scalar ? 9 : 3, max: scalar ? 27 : 9, step: 2 }, v => {
      n = Math.round(v);
      if (scalar) grid = scalarGrid(n);
      apply();
    });
    spatialProps(plot, chart, options, props);
    const stop = observeTheme(chart.refreshTheme, plot);
    const dispose = mountViewTools(plot, props, chart.tools, false);
    return () => { dispose(); stop(); chart.dispose(); };
  });
}
