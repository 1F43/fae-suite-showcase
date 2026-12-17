/** Shows how to configure dashboard with funnel, histogram, and builder. */

import { presentationOf, readChartAppearance, type ChartMetrics, type ChartPresentation } from '@fae-suite/charts-core';
import { createDashboardChart, type DashboardOptions, type DashboardOption } from "@fae-suite/charts-cartesian/dashboard";
import { chartExample, colorProps, observeTheme, radiusProp } from "./preview";
import { crosshairProps, navigationProps, type AxisPresentation, type ChartProps } from "./props";
import { mountViewTools } from './viewTools';

import { literal } from './source';

interface Update {
  <Args extends unknown[]>(build: (...args: Args) => DashboardOptions, ...args: Args): void;
  custom(next: DashboardOptions, code: string, setup?: string): void;
}

const cornerLabels: Record<string, string> = {
  funnel: 'Stage corners (px)', pie: 'Slice corners (px)', treemap: 'Tile corners (px)', sunburst: 'Slice corners (px)',
  'grouped-bars': 'Bar corners (px)', 'floating-bars': 'Bar corners (px)', waterfall: 'Bar corners (px)',
  histogram: 'Bin corners (px)', 'box-plot': 'Box corners (px)', doughnut: 'Slice corners (px)',
};

function hideGrid<T extends { splitLine?: { show?: boolean } }>(axes?: T | T[]): T | T[] | undefined {
  const hide = (axis: T): T => ({ ...axis, splitLine: { ...axis.splitLine, show: false } });
  return Array.isArray(axes) ? axes.map(hide) : axes && hide(axes);
}

function updateAxis<T extends object>(axis: T | T[] | undefined, changes: Partial<T>): T | T[] | undefined {
  if (Array.isArray(axis)) return axis.map((item, i) => i ? item : { ...item, ...changes });
  return axis && { ...axis, ...changes };
}

export function dashboardExample(
  host: HTMLElement,
  title: string,
  builder: string,
  data: Record<string, unknown>,
  expression: string,
  options: DashboardOptions,
  configure?: (props: ChartProps, update: Update, theme: ChartMetrics & ChartPresentation) => void,
  sourceSetup?: { imports?: readonly string[]; code?: string; dataset?: string; interval?: number },
) {
  const cartesian = !['pieChart', 'radarChart', 'polarAreaChart', 'gaugeChart', 'funnelChart', 'treemapChart', 'sunburstChart', 'sankeyChart', 'mapChart'].includes(builder);
  const imports = ['createDashboardChart', builder, ...(sourceSetup?.imports ?? [])].join(', ');
  const header = `import { ${imports} } from '@fae-suite/charts-cartesian/dashboard';
import '@fae-suite/charts-cartesian/tooltip.css';
import { ${Object.keys(data).join(', ')} } from './data';

${sourceSetup?.code ? sourceSetup.code + '\n\n' : ''}`;
  return chartExample(host, title, '', (plot, _, props) => {
    const entries = Object.entries(data);
    props.files['data.ts'] = sourceSetup?.dataset ?? entries.map(([key, value]) => 'export const ' + key + ' = ' + literal(value) + ';').join('\n\n');
    const argument = (value: unknown) => entries.find(([, input]) => input === value)?.[0] ?? literal(value);
    let source = options;
    let tooltips = true, grid = true, legend = true;
    let axes: AxisPresentation | undefined;
    const build: DashboardOptions = (theme): DashboardOption => {
      const config = typeof source === "function" ? source(theme) : source;
      const xAxis = axes ? updateAxis(config.xAxis, { position: axes.xSide, inverse: axes.reverseX }) : config.xAxis;
      const yAxis = axes ? updateAxis(config.yAxis, { position: axes.ySide, inverse: axes.reverseY }) : config.yAxis;
      return {
        ...config,
        ...(!tooltips && { tooltip: { show: false } }),
        ...(!legend && { legend: { show: false } }),
        ...(cartesian && { xAxis: grid ? xAxis : hideGrid(xAxis), yAxis: grid ? yAxis : hideGrid(yAxis) }),
      };
    };
    const chart = createDashboardChart(plot, build, { reader: { label: title },
      interaction: cartesian ? { pan: true, zoom: true } : undefined,
      crosshair: cartesian ? { visible: true, labels: true } : undefined });
    const apply = () => chart.setOptions(build);
    const repaint = () => chart.refreshTheme();
    colorProps(plot, props);
    const stop = observeTheme(repaint, plot);
    const crosshair = { visible: true, labels: true, snap: true };
    let interaction = { pan: true, zoom: true };
    let call = expression, prelude = '';
    props.source(() => {
      const settings = { reader: { label: title }, ...(cartesian && { crosshair, interaction }) };
      const changes = {
        ...(!tooltips && { tooltip: { show: false } }),
        ...(!legend && { legend: { show: false } }),
        ...(cartesian && (axes || !grid) && {
          xAxis: { ...(axes && { position: axes.xSide, inverse: axes.reverseX }), ...(!grid && { splitLine: { show: false } }) },
          yAxis: { ...(axes && { position: axes.ySide, inverse: axes.reverseY }), ...(!grid && { splitLine: { show: false } }) },
        }),
      };
      const interval = sourceSetup?.interval;
      const feed = interval ? 'const optionsAt = (seconds: number) => ' + call + ';\n' : '';
      const initial = interval ? 'optionsAt(0)' : call;
      return header + prelude + feed +
        'const chart = createDashboardChart(host, ' + initial + ', ' + literal(settings) + ');' +
        (Object.keys(changes).length ? '\nchart.instance.setOption(' + literal(changes) + ');' : '') +
        (interval ? '\nconst start = performance.now();\nconst timer = setInterval(() => chart.setOptions(optionsAt((performance.now() - start) / 1000)), ' + interval + ');' : '') +
        '\n\n// On unmount\n' + (interval ? 'clearInterval(timer);\n' : '') + 'chart.dispose();';
    });
    if (cartesian) {
      crosshairProps(props, ({ showCrosshair, showCrosshairLabels }) => {
        crosshair.visible = showCrosshair;
        crosshair.labels = showCrosshairLabels;
        chart.setCrosshair({ ...crosshair });
      });
      if (builder === 'baselineChart' || builder === 'rangeBandChart' || host.dataset.example === 'stacked-area')
        props.toggle('Snap to points', true, snap => { crosshair.snap = snap; chart.setCrosshair({ ...crosshair }); });
    }
    if (configure) {
      const { metrics } = readChartAppearance(plot);
      function update<Args extends unknown[]>(factory: (...args: Args) => DashboardOptions, ...args: Args) {
        const name = expression.slice(0, expression.indexOf('('));
        update.custom(factory(...args), name + '(' + args.map(argument).join(', ') + ')');
      }
      update.custom = (next: DashboardOptions, code: string, setup = '') => { source = next; call = code; prelude = setup; apply(); };
      configure(props, update, { ...metrics, ...presentationOf(metrics) });
    }
    if (cartesian) props.toggle('Grid', true, (value) => { grid = value; apply(); });
    const configuredLegend = chart.instance.getOption().legend;
    if (Array.isArray(configuredLegend) ? configuredLegend.length : configuredLegend)
      props.toggle('Legend', true, (value) => { legend = value; apply(); });
    props.toggle('Tooltips', true, (value) => { tooltips = value; apply(); });
    const label = cornerLabels[host.dataset.example ?? ''];
    if (label) radiusProp(props, plot, repaint, label);
    if (cartesian) navigationProps(props, { interaction: next => { interaction = next; chart.setInteraction(next); },
      axes: (next) => { axes = next; apply(); } });
    const disposeTools = mountViewTools(plot, props, chart.tools, cartesian);
    return () => { disposeTools(); stop(); chart.dispose(); };
  });
}
