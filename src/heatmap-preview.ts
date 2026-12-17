/** Mounts the heatmap preview and updates it from the example controls. */

import { createChoiceToggle } from '@fae-suite/ui';
import { createHeatmapChart, type HeatmapCanvasOptions } from '@fae-suite/charts-cartesian/heatmap';
import { observeDocsTheme } from '@fae-suite/docs/example';
import { cells, days, hours } from '../charts/previews/data/heatmap';

const measures = [{ label: 'Requests', value: 'requests' }, { label: 'Wait time', value: 'wait' }] as const;
const waitTimes = cells.map(cell => ({ ...cell, value: Math.round(cell.value * .25 + cell.yIndex * 8) }));
const scales = {
  requests: { max: 100, unit: 'Requests' },
  wait: { max: 60, unit: 'Minutes' },
};

export function mount(host: HTMLElement) {
  host.innerHTML = `<div class="heatmap-toolbar chart-preview-heading"><h3>Support activity</h3><div></div></div>
    <div class="heatmap-plot"></div>`;
  let measure: typeof measures[number]['value'] = 'requests';
  const options = (): HeatmapCanvasOptions => ({
    accessibleLabel: measure === 'requests' ? 'Support requests by weekday and hour' : 'Wait time by weekday and hour',
    xAxis: { categories: days },
    yAxis: { categories: hours },
    cells: measure === 'requests' ? cells : waitTimes,
    colorScale: {
      min: 0, max: scales[measure].max,
      colors: ['var(--chart-surface)', 'var(--chart-scale-low)', 'var(--chart-scale-high)'],
      legend: { label: scales[measure].unit },
    },
    showCrosshair: true, showCrosshairLabels: true, interaction: { pan: true, zoom: true },
    cell: { gap: 3 },
  });
  const chart = createHeatmapChart(host.querySelector('.heatmap-plot')!, options());
  const stopTheme = observeDocsTheme(chart.refreshTheme);
  const settings = () => ({
    options: measures, value: measure, ariaLabel: 'Support metric',
    onChange(value: typeof measure) { measure = value; control.update(settings()); chart.setOptions(options()); },
  });
  const control = createChoiceToggle(host.querySelector('.heatmap-toolbar > div')!, settings());
  return () => { control.dispose(); stopTheme(); chart.dispose(); };
}
