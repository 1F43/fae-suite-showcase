/** Shows grid with change and global filter change handling in a working example. */

import { readFileSync } from 'node:fs';
import { html, text, bind, when } from '../markup.mjs';
import { button, control as c } from './shared.mjs';

function read(file) {
  return readFileSync(new URL('../../src/examples/' + file, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
}

export const grids = {
  'data-grid': {
    imports: "import type { GridColumn, DataGridOptions, DataGridApi } from '@fae-suite/grid';\nimport { createDataGridPageSource, getFilterValue, matchesComparison, matchesExternalFilter, type DataGridLayoutState } from '@fae-suite/grid/data';\nimport { copyDataGridCsv, exportDataGridCsv } from '@fae-suite/grid/export/csv';\nimport { exportDataGridJson } from '@fae-suite/grid/export/json';\nimport { exportDataGridPdf } from '@fae-suite/grid/export/pdf';\nimport { exportDataGridXlsx } from '@fae-suite/grid/export/xlsx';",
    shared: read('data-grid.ts').split('const assets = ')[1].split('export function mount')[0]
      .replace(/^/, 'const assets = ').trim(),
    nodes: [html('section', { class: 'asset-library' },
      html('div', { class: 'asset-library-toolbar' }, html('div', { class: 'asset-search' }, c('SearchInput', 'search')),
        button('Group by collection', 'v.toggleGroup()', { 'aria-pressed': bind('v.grouped'), disabled: bind('v.remote') }),
        button(text("v.rows === 120 ? 'Load 10,000 rows' : 'Use 120 rows'"), 'v.scale()', { disabled: bind('v.remote') }),
        button('Use paged source', 'v.toggleSource()', { 'aria-pressed': bind('v.remote') }),
        button('Save layout', 'v.save()'), button('Restore layout', 'v.restore()', { disabled: bind('v.noLayout') }),
        button('Export CSV', 'v.exportCsv()')),
      html('div', { class: 'grid-host' }, c('DataGrid', 'grid')),
      html('output', { class: 'asset-library-summary' }, text('v.summary')),
    )],
    setup: `let rows = makeRows(120), grouped = false, query = '', selected = 0;
let exportCsv: (() => Promise<void>) | undefined;
let api: DataGridApi<Asset> | undefined;
let remote = false;
let source: ReturnType<typeof createAssetPageSource> | undefined;
let stopSource: (() => void) | undefined;
let layout: DataGridLayoutState = {};
let saved: DataGridLayoutState | undefined;
let activity = '';
const appearance = createAssetAppearance((rowId, count) => {
  rows = updateFileCount(rows, rowId, count);
  refresh();
});
function settings(): DataGridOptions<Asset> {
  return {
    ...appearance(readProps(), remote), ...(remote && source ? { dataSource: source, remoteOperations: { sorting: true, filtering: true } } : { rows }),
    getRowId: getAssetId, globalFilter: query, locale: 'en', ariaLabel: 'Asset library',
    exportOptions: {
      fileName: 'assets',
      exporters: { csv: exportDataGridCsv, json: exportDataGridJson, clipboard: copyDataGridCsv, pdf: exportDataGridPdf, xlsx: exportDataGridXlsx },
    },
    grouping: grouped && !remote ? assetGrouping : undefined,
    onReady(ready) { api = ready; exportCsv = () => ready.exportFile('csv'); },
    onLayoutStateChange(state) { layout = state; },
    onSelectionChange(ids) { if (selected !== ids.size) { selected = ids.size; refresh(); } },
  };
}
return Object.assign(() => ({
  rows: rows.length, grouped, remote, noLayout: !saved, grid: settings(), exportCsv: () => void exportCsv?.(),
  summary: [remote ? (source?.getSnapshot().rows.length ?? 0) + ' paged assets retained' : rows.length.toLocaleString('en') + ' assets',
    selected + ' selected', activity].filter(Boolean).join(' · '),
  toggleSource() {
    remote = !remote;
    if (remote && !source) { source = createAssetPageSource(); stopSource = source.subscribe(() => queueMicrotask(refresh)); }
    refresh();
  },
  save() { saved = structuredClone(layout); activity = 'Layout saved'; refresh(); },
  restore() { if (saved) { api?.setLayout(saved); activity = 'Layout restored'; refresh(); } },
  toggleGroup() { grouped = !grouped; refresh(); },
  scale() { rows = makeRows(rows.length === 120 ? 10000 : 120); refresh(); },
  search: { ariaLabel: 'Search assets', placeholder: 'Search assets…', showSearchIcon: true,
    onChange(value: string) { query = value; refresh(); } },
}), { dispose() { stopSource?.(); source?.dispose(); } });`,
  },
  'property-grid': {
    imports: "import type { PropertyGridOptions } from '@fae-suite/grid';\nimport { createChoiceToggle, type ChoiceToggleSettings } from '@fae-suite/ui';",
    shared: 'type PropertyDemoProps' + read('property-grid.ts').split('type PropertyDemoProps')[1].split('export function mount')[0],
    nodes: [html('div', { class: 'property-workspace' },
      when('!v.grid.searchable', html('div', { class: 'property-search' }, c('SearchInput', 'search'))),
      html('div', { class: 'property-host' }, c('PropertyGrid', 'grid')))],
    setup: `let values: PropertyGridOptions['values'] = startingValues;
let query = '';
const appearance = createPropertyAppearance();
function setQuery(value: string) { query = value; refresh(); }
function onValueChange(id: string, value: unknown) {
  values = { ...values, [id]: value };
  refresh();
}
return () => ({
  search: { type: 'search', ariaLabel: 'Find a workspace property', placeholder: 'Find a workspace property…',
    clearable: true, value: query, onChange: setQuery },
  grid: { ...appearance(readProps(), refresh), ariaLabel: 'Workspace properties', values, onValueChange,
    globalFilter: query, onGlobalFilterChange: setQuery },
});`,
  },
};
