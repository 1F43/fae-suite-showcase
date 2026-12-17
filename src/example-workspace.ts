/** Manages value changes and click actions for example workspace. */

import '@fae-suite/grid/dom.css';
import '@fae-suite/docking/browser.css';
import { createDock, createDockColumn, createDockLeaf, createDockRow, type DockGroupData } from '@fae-suite/docking';
import { createDataGrid, type DataGridOptions } from '@fae-suite/grid';
import { createActionButton, createScrollArea, createSearchInput } from '@fae-suite/ui';
import { createCartesianChart, type CartesianCanvasOptions, type CartesianLineSeries, type CartesianPoint } from '@fae-suite/charts-cartesian';
import { chartTheme, formatChartValue, NumericSeriesBuffer } from '@fae-suite/charts-core';
import { observeDocsTheme } from '@fae-suite/docs/example';
import { workspaceAppearance } from '../docking/workspacePresets';
import { stream } from './live';

const colors = [chartTheme.accent, chartTheme.positive, chartTheme.warning];
const sources = [
  { name: 'Carrier', hz: 120, gain: .62 },
  { name: 'Harmonic', hz: 240, gain: .26 },
  { name: 'Overtone', hz: 480, gain: .14 },
  { name: 'Subharmonic', hz: 60, gain: .064 },
  { name: 'Sideband A', hz: 180, gain: .052 },
  { name: 'Sideband B', hz: 300, gain: .045 },
  { name: 'Reference', hz: 390, gain: .073 },
  { name: 'Pilot', hz: 570, gain: .041 },
  { name: 'Calibration', hz: 690, gain: .034 },
];
const samples = Array.from({ length: 161 }, (_, i) => i * 100 / 160);
const bands = Array.from({ length: 48 }, (_, i) => i * 15 + 15);
const percent = (value: number) => Math.round(value) + '%';
type SampleSeries = CartesianLineSeries & { data: readonly CartesianPoint[] };
type SampleChart = Omit<CartesianCanvasOptions, 'series'> & { series: readonly SampleSeries[] };

export function mount(host: HTMLElement) {
  const listeners = new Set<() => void>();
  let time = 1;
  let frame = 0;
  let history = Array.from({ length: 50 }, (_, i) => level(time + (i - 49) * .128));
  function amplitude(index: number, phase = time) {
    return sources[index].gain * (.67 + .32 * Math.sin(phase * (1.5 + index * .6) + index * 2.4));
  }
  function level(phase: number) {
    return 100 * Math.sqrt(sources.reduce((sum, _, i) => sum + amplitude(i, phase) ** 2, 0) / 2);
  }
  function panel(makeOptions: () => SampleChart) {
    return { mount(el: HTMLElement) {
      const plot = el.appendChild(document.createElement('div'));
      plot.className = 'bench-plot';
      const initial = makeOptions();
      const chart = createCartesianChart(plot, {
        ...initial, interaction: { pan: true, zoom: true, mode: 'axis' },
        showCrosshair: true, showCrosshairLabels: true, showHoverPoints: true,
        crosshair: { snap: false, horizontal: true },
      });
      const theme = observeDocsTheme(chart.refreshTheme);
      const buffers = initial.series.map(series => {
        const buffer = new NumericSeriesBuffer(series.data.length);
        return { buffer, unbind: chart.model.bindNumericSeries(series.id, buffer, chart.invalidate),
          x: Float64Array.from(series.data, point => point.x), y: new Float64Array(series.data.length) };
      });
      const update = () => makeOptions().series.forEach((series, index) => {
        const { buffer, x, y } = buffers[index];
        series.data.forEach((point, i) => { y[i] = point.y; });
        buffer.replace(x, y);
      });
      listeners.add(update);
      return {
        visibilityChanged(visible: boolean) {
          if (visible) { listeners.add(update); update(); }
          else listeners.delete(update);
        },
        dispose() {
          listeners.delete(update);
          buffers.forEach(({ unbind, buffer }) => { unbind(); buffer.dispose(); });
          theme(); chart.dispose(); plot.remove();
        },
      };
    } };
  }

  const line = (id: string, color: string, data: CartesianPoint[], area = false): SampleSeries =>
    ({ id, name: id, color, type: 'line', data, area: area ? { baseline: 'domain-min' } : undefined });
  const waveform = panel(() => ({
    accessibleLabel: 'Live signal waveform', showCrosshair: true, showLinePoints: false,
    xAxis: { min: 0, max: 100, targetTickCount: 4, format: value => formatChartValue(value) + ' ms' },
    yAxis: { min: -1, max: 1, targetTickCount: 3 },
    series: [
      line('Carrier', colors[0], samples.map(x => ({ x, y: amplitude(0) * Math.sin(x * .754 + time * 5) }))),
      line('Mixed signal', colors[1], samples.map(x => ({ x, y: sources.reduce((sum, source, i) =>
        sum + amplitude(i) * Math.sin(x * source.hz * Math.PI / 500 + time * (5 + i * .8)), 0) }))),
    ],
  }));
  const spectrum = panel(() => ({
    accessibleLabel: 'Live frequency spectrum', showCrosshair: true,
    xAxis: { min: 0, max: 735, targetTickCount: 4, format: value => formatChartValue(value) + ' Hz' },
    yAxis: { min: 0, max: 80, targetTickCount: 3, format: percent },
    series: [{ id: 'spectrum', name: 'Level', type: 'bar', color: colors[0], data: bands.map((hz, i) => {
      const peaks = sources.map((source, n) => amplitude(n) * Math.exp(-(((hz - source.hz) / (28 + n * 9)) ** 2)));
      return { x: hz, y: 100 * Math.max(...peaks) + 2 + 1.8 * Math.sin(i * 11 + time * 4) };
    }) }],
  }));
  const historyPanel = panel(() => ({
    accessibleLabel: 'Recent signal levels', showCrosshair: true, showLinePoints: false,
    xAxis: { min: 0, max: 49, targetTickCount: 4, format: value => Math.round((value - 49) / 8) + 's' }, yAxis: { min: 0, max: 50, targetTickCount: 3, format: percent },
    series: [line('RMS level', colors[2], history.map((y, x) => ({ x, y })), true)],
  }));

  function channels(el: HTMLElement) {
    const root = el.appendChild(document.createElement('div'));
    root.className = 'channel-panel';
    const toolbar = root.appendChild(document.createElement('div'));
    toolbar.className = 'sample-heading';
    const searchHost = toolbar.appendChild(document.createElement('div'));
    const info = toolbar.appendChild(document.createElement('output'));
    const slot = root.appendChild(document.createElement('div'));
    let query = '';
    const rows = () => sources.map(({ name, hz }, index) => {
      const peak = Math.round(100 * amplitude(index));
      return { name, hz, peak, rms: Math.round(peak / Math.SQRT2), band: hz < 240 ? 'Low' : hz < 480 ? 'Mid' : 'High' };
    });
    type Row = ReturnType<typeof rows>[number];
    const options = (): DataGridOptions<Row> => ({
      rows: rows(), ariaLabel: 'Live channel readings', fitColumnsToWidth: true, getRowId: row => row.name, globalFilter: query,
      columns: [
        { id: 'signal', header: 'Signal', accessor: row => row.name, minSize: 86, grow: 1, sortable: true, resizable: true },
        { id: 'hz', header: 'Frequency', accessor: row => row.hz, size: 86, minSize: 74, sortable: true, resizable: true },
        { id: 'peak', header: 'Peak %', accessor: row => row.peak, size: 74, minSize: 62, sortable: true, resizable: true },
        { id: 'rms', header: 'RMS %', accessor: row => row.rms, size: 74, minSize: 62, sortable: true, resizable: true, hideBelowWidth: 345 },
        { id: 'band', header: 'Band', accessor: row => row.band, size: 72, minSize: 58, sortable: true, resizable: true, hideBelowWidth: 445 },
      ],
    });
    const table = createDataGrid(slot, options());
    info.textContent = sources.length + ' signals';
    const search = createSearchInput(searchHost, { ariaLabel: 'Search channels', placeholder: 'Search channels…', clearable: true,
      onChange(value) { query = value; table.update(options()); } });
    const update = () => { if (frame % 4 === 0) table.update(options()); };
    listeners.add(update);
    return { dispose() { listeners.delete(update); search.dispose(); table.dispose(); root.remove(); } };
  }

  const leaf = createDockLeaf<string, DockGroupData>;
  const layout = () => {
    const signal = leaf(['Waveform', 'Signal guide'], 'Waveform', { autoHideTabs: { 'Signal guide': 'left' } });
    return host.clientWidth < 630
      ? createDockColumn(.51, signal, leaf(['Spectrum', 'Channels', 'History']))
      : createDockRow(.60, createDockColumn(.43, signal, leaf('Channels')),
        createDockColumn(.55, leaf('Spectrum'), leaf('History')));
  };
  const dock = createDock(host, {
    layout: layout(),
    appearance: { ...workspaceAppearance, showClose: false, showAddButton: false, tabOverflow: 'wrap' },
    panels: {
      Waveform: waveform, Spectrum: spectrum, History: historyPanel, Channels: { mount: channels },
      'Signal guide': { mount(el, _, workspace) {
        const content = document.createElement('div');
        content.className = 'signal-guide';
        content.innerHTML = '<p>Nine simulated signals feed this workspace. Each view reads the same stream.</p><dl><dt>Waveform</dt><dd>Compare the carrier with the combined signal. Hover to read both traces at the same time.</dd><dt>Spectrum</dt><dd>Find frequency peaks and match them to the channel table.</dd><dt>Channels</dt><dd>Filter by frequency band or sort by peak level. The values keep updating as you browse.</dd><dt>History</dt><dd>Follow the combined RMS level over the last six seconds.</dd></dl><output aria-live="off"></output><div></div>';
        const scroll = createScrollArea(el, { content });
        const status = content.querySelector('output')!;
        const read = () => { if (frame % 4 === 0) status.textContent = percent(level(time)) + ' combined RMS'; };
        status.textContent = percent(level(time)) + ' combined RMS';
        const button = createActionButton(content.lastElementChild as HTMLElement, {
          kind: 'standard', content: 'Show channels', onClick: () => workspace.activate('Channels'),
        });
        listeners.add(read);
        return { dispose() { listeners.delete(read); button.dispose(); scroll.dispose(); } };
      } },
    },
  });
  const stop = stream(host, 32, elapsed => {
    time += elapsed / 1000;
    if (++frame % 4 === 0) history = [...history.slice(1), level(time)];
    listeners.forEach(update => update());
  });
  let narrow = host.clientWidth < 630;
  const observer = new ResizeObserver(() => {
    const next = host.clientWidth < 630;
    if (next === narrow) return;
    narrow = next;
    dock.syncLayout(layout());
  });
  observer.observe(host);
  return () => { observer.disconnect(); stop(); dock.dispose(); };
}
