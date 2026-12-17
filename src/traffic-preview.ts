/** Defines days, grid, and accessible label for traffic preview. */

import { createCartesianChart, type CartesianCanvasOptions } from '@fae-suite/charts-cartesian';
import { observeDocsTheme } from '@fae-suite/docs/example';
import { createDataGrid, createPropertyGrid, type DataGridOptions, type PropertyGridOptions } from '@fae-suite/grid';
import { dailyTraffic } from './traffic-data';

export function createReport() {
  const state = {
    days: 42, end: new Date().toLocaleDateString('sv-SE'), plot: 'area',
    grid: true, legend: true, crosshair: true, smooth: true,
  };
  const format = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const day = 86400000;
  function data() {
    const last = Math.floor(Date.parse(state.end) / day);
    return Array.from({ length: state.days }, (_, i) => dailyTraffic(last - state.days + 1 + i));
  }
  let rows = data();
  const listeners = new Set<(newRange: boolean) => void>();
  function update(changes: Partial<typeof state>) {
    Object.assign(state, changes);
    const newRange = 'days' in changes || 'end' in changes;
    if (newRange) rows = data();
    for (const refresh of listeners) refresh(newRange);
  }

  const label = (value: number) => format.format(new Date(Math.round(value) * day));
  function plot(container: HTMLElement) {
    const options = (): CartesianCanvasOptions => ({
      accessibleLabel: 'Visits and signups over ' + state.days + ' days',
      showGrid: state.grid, legend: state.legend, showCrosshair: state.crosshair,
      interaction: { pan: true, zoom: true },
      xAxis: {
        format: label, targetTickCount: container.clientWidth < 420 ? 3 : 6,
        min: rows[0].date - .5, max: rows.at(-1)!.date + .5,
      },
      yAxis: { includeZero: true, targetTickCount: 5 },
      series: (['visits', 'signups'] as const).map(id => ({
        id, name: id === 'visits' ? 'Visits' : 'Signups',
        color: id === 'visits' ? 'var(--chart-scale-mid)' : 'var(--chart-scale-high)',
        data: rows.map(row => ({ x: row.date, y: row[id] })),
        type: state.plot === 'bar' ? 'bar' : 'line',
        interpolation: state.smooth ? 'smooth' : 'linear',
        area: state.plot === 'area' ? { baseline: 'domain-min' } : undefined,
      })),
    });
    const chart = createCartesianChart(container, options());
    const stop = observeDocsTheme(() => chart.refreshTheme());
    const refresh = () => chart.setOptions(options());
    listeners.add(refresh);
    return { dispose() { listeners.delete(refresh); stop(); chart.dispose(); } };
  }

  function table(container: HTMLElement) {
    type Row = typeof rows[number];
    const options = (): DataGridOptions<Row> => ({
      ariaLabel: 'Daily traffic', fitColumnsToWidth: true,
      rows: [...rows].reverse(), getRowId: (row: Row) => String(row.date),
      columns: [
        { id: 'date', header: 'Date', sortable: true, accessor: (row: Row) => new Date(row.date * day).toISOString().slice(0, 10) },
        { id: 'visits', header: 'Visits', dataType: 'number', sortable: true, accessor: (row: Row) => row.visits },
        { id: 'signups', header: 'Signups', dataType: 'number', sortable: true, accessor: (row: Row) => row.signups },
      ],
    });
    const grid = createDataGrid(container, options());
    const refresh = (newRange: boolean) => { if (newRange) grid.update(options()); };
    listeners.add(refresh);
    return { dispose() { listeners.delete(refresh); grid.dispose(); } };
  }

  function settings(container: HTMLElement) {
    const options = (): PropertyGridOptions => ({
      ariaLabel: 'Chart settings', searchable: false, values: { ...state },
      schema: [
        { id: 'legend', label: 'Legend', category: 'Chart', editor: 'boolean' },
        { id: 'grid', label: 'Grid lines', category: 'Chart', editor: 'boolean' },
        { id: 'crosshair', label: 'Crosshair', category: 'Chart', editor: 'boolean' },
        { id: 'smooth', label: 'Smooth lines', category: 'Chart', editor: 'boolean', visible: state.plot !== 'bar' },
      ],
      onValueChange(id, value) { update({ [id]: value }); },
    });
    const grid = createPropertyGrid(container, options());
    const refresh = () => grid.update(options());
    listeners.add(refresh);
    return { dispose() { listeners.delete(refresh); grid.dispose(); } };
  }

  return { state, update, plot, table, settings };
}
