/** Shows how to configure custom with show grid, x axis, and paint background. */

import { data } from './data/custom';
import dataset from './data/custom.ts?raw';
import { canvasSource, expression } from './source';
import { createCartesianChart, createCustomSeries, type CartesianCanvasOptions, type CartesianPaintFrame, type CustomSeriesFrame } from '@fae-suite/charts-cartesian';
import { corridor, distribution } from './painters';
import painters from './painters.ts?raw';
import { chartExample, colorProps, observeTheme, radiusProp } from './preview';
import { crosshairProps, interpolationProp, navigationProps, type Interpolation } from './props';
import { mountViewTools } from './viewTools';

export function mount(host: HTMLElement) {
  const custom = host.dataset.example === 'custom-chart';
  const code = `import { createCartesianChart${custom ? ', createCustomSeries' : ''} } from '@fae-suite/charts-cartesian';
import '@fae-suite/charts-cartesian/tooltip.css';
import { data } from './data';
import { ${custom ? 'distribution' : 'corridor'} } from './painter';

const chart = createCartesianChart(host, CHART_OPTIONS);

// On unmount
chart.dispose();`;
  return chartExample(host, custom ? 'Load by hour' : 'Target zone', code, (plot, _, props) => {
    props.files['data.ts'] = dataset;
    props.files['painter.ts'] = painters;
    let spread = 16, bands = 7, threshold = 55, tolerance = 13, interpolation: Interpolation = 'smooth';
    const paint = (frame: CustomSeriesFrame) => distribution(frame, spread, bands);
    const background = (frame: CartesianPaintFrame) => corridor(frame, threshold, tolerance);
    const base = { id: 'load', name: 'Load', color: 'var(--chart-accent)', data };
    const series = () => [custom ? createCustomSeries({ ...base, paint }) : { ...base, interpolation }];
    const options: CartesianCanvasOptions = {
      showGrid: true, showCrosshair: true, showCrosshairLabels: true, interaction: { pan: true, zoom: true },
      xAxis: { min: 0.5, max: 12.5 }, yAxis: { min: 0, max: 100 }, series: series(), paintBackground: custom ? undefined : background,
    };
    const chart = createCartesianChart(plot, options);
    const patch = (changes: Partial<CartesianCanvasOptions>) => chart.setOptions(Object.assign(options, changes));
    props.source(() => canvasSource(code, {
      ...options,
      paintBackground: custom ? undefined : expression('frame => corridor(frame, ' + threshold + ', ' + tolerance + ')'),
      series: [custom ? expression("createCustomSeries({ id: 'load', name: 'Load', color: 'var(--chart-accent)', data, paint: frame => distribution(frame, " + spread + ", " + bands + ") })")
        : { ...base, interpolation, data: expression('data') }],
    }));
    props.toggle('Axes', true, showAxes => patch({ showAxes }));
    props.toggle('Tooltips', true, visible => patch({ tooltip: visible ? undefined : false }));
    if (custom) {
      props.number('Spread', spread, { min: 5, max: 25 }, value => { spread = value; chart.invalidate(); });
      props.number('Bands per side', bands, { min: 2, max: 12 }, value => { bands = value; chart.invalidate(); });
      radiusProp(props, plot, chart.refreshTheme, 'Band corners (px)');
    } else {
      props.number('Tolerance', tolerance, { min: 2, max: 24 }, value => { tolerance = value; chart.invalidate(); });
      props.number('Target', threshold, { min: 0, max: 100 }, value => { threshold = value; chart.invalidate(); });
      interpolationProp(props, value => { interpolation = value; patch({ series: series() }); });
    }
    props.toggle('Grid', true, showGrid => patch({ showGrid }));
    crosshairProps(props, patch);
    navigationProps(props, { interaction: interaction => patch({ interaction }),
      axes: axes => patch({ xAxis: { ...options.xAxis, position: axes.xSide, reverse: axes.reverseX },
        yAxis: { ...options.yAxis, position: axes.ySide, reverse: axes.reverseY } }) });
    colorProps(plot, props);
    const stop = observeTheme(chart.refreshTheme, plot);
    const dispose = mountViewTools(plot, props, chart.tools, true);
    return () => { dispose(); stop(); chart.dispose(); };
  });
}
