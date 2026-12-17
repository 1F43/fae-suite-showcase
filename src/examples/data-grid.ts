/** Mounts a grid with sample asset records, search, and a paged data source. */

import { createDataGrid, type GridColumn, type DataGridOptions, type DataGridApi } from '@fae-suite/grid';
import { createDataGridPageSource, getFilterValue, matchesComparison, matchesExternalFilter, type DataGridLayoutState } from '@fae-suite/grid/data';
import { copyDataGridCsv, exportDataGridCsv } from '@fae-suite/grid/export/csv';
import { exportDataGridJson } from '@fae-suite/grid/export/json';
import { exportDataGridPdf } from '@fae-suite/grid/export/pdf';
import { exportDataGridXlsx } from '@fae-suite/grid/export/xlsx';
import { createSearchInput } from '@fae-suite/ui';
import { button, el } from '../view';

const assets = [
  'Atlas guidelines',
  'Baseline icons',
  'Color primitives',
  'Display type',
  'Elevation study',
  'Form templates',
  'Glyph library',
  'Hero compositions',
  'Interface kit',
  'Journal layouts',
  'Keyboard maps',
  'Logo variations',
];
const collections = ['Foundations', 'Components', 'Editorial'];
const owners = ['Mira Chen', 'Alex Kim', 'Dev Patel', 'Noor Ali'];
const states = ['Ready', 'In review', 'Draft'];
function makeRows(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: String(i + 1),
    name: assets[i % assets.length] + (i < assets.length ? '' : ' ' + (1 + Math.floor(i / assets.length))),
    collection: collections[i % 3],
    owner: owners[i % 4],
    status: states[Math.floor(i / 2) % 3],
    files: (i * 7) % 41 + 1,
    format: ['PDF', 'SVG', 'PNG', 'Figma'][i % 4],
    notes: i % 4 === 0
      ? 'Includes a reference sheet, annotated screenshots, and the original editable assets.'
      : 'Ready for the next review.',
  }));
}
type Asset = ReturnType<typeof makeRows>[number];
const getAssetId = (row: Asset) => row.id;
const columns: GridColumn<Asset>[] = [
  {
    id: 'name',
    header: 'Asset name',
    sortable: true,
    filterable: true,
    resizable: true,
    accessor: (r) => r.name,
    size: 220,
    grow: 2,
    cellClassName: 'asset-name',
  },
  {
    id: 'collection',
    header: 'Collection',
    sortable: true,
    filterable: true,
    resizable: true,
    accessor: (r) => r.collection,
    size: 145,
  },
  {
    id: 'notes', header: 'Notes', accessor: r => r.notes, wrapLines: 3, size: 200,
  },
  {
    id: 'owner',
    header: 'Owner',
    sortable: true,
    filterable: true,
    resizable: true,
    accessor: (r) => r.owner,
    size: 120,
  },
  {
    id: 'status',
    header: 'Status',
    sortable: true,
    filterable: true,
    resizable: true,
    accessor: (r) => r.status,
    size: 115,
    mountCell(host, state) {
      const pill = host.ownerDocument.createElement('span');
      pill.className = 'status-pill';
      const paint = (name: string) => {
        pill.textContent = name;
        pill.dataset.state = name;
      };
      paint(state.row.status);
      host.append(pill);
      return { update: (s) => paint(s.row.status), dispose: () => pill.remove() };
    },
  },
  { id: 'format', header: 'Format', accessor: r => r.format, size: 105 },
  { id: 'files', header: 'Files', dataType: 'number', accessor: r => r.files, size: 100 },
];

type GridDemoProps = Pick<DataGridOptions<Asset>,
  'rowHeightMode' | 'rowHeight' | 'overscan' | 'newestFirst' | 'fitColumnsToWidth' | 'showHeader'
  | 'selectionMode' | 'multipleSelectionBehavior' | 'columnVirtualization' | 'columnFixing' | 'paging' | 'freezeRowOrder' | 'detailEstimatedHeight' | 'groupRowHeight'
  | 'loading'> & { pageSize?: number };

const assetGrouping: DataGridOptions<Asset>['grouping'] = {
  getPath: row => [{ id: row.collection, label: row.collection }], defaultExpanded: false,
};
const assetTotals: DataGridOptions<Asset>['summaries'] = {
  totalItems: [
    { columnId: 'name', summaryType: 'count', label: 'Assets' },
    { columnId: 'files', summaryType: 'sum', label: 'Files' },
  ],
};
const assetDetail: NonNullable<DataGridOptions<Asset>['mountDetail']> = (host, state) => {
  const details = host.ownerDocument.createElement('div');
  details.className = 'asset-detail';
  host.append(details);
  function update({ row }: typeof state) {
    details.textContent = row.owner + ' · ' + row.files + ' source files · ' + row.notes;
  }
  update(state);
  return { update, dispose: () => details.remove() };
};

function updateFileCount(rows: Asset[], rowId: string, files: number) {
  const index = rows.findIndex(row => row.id === rowId);
  if (index === -1) return rows;
  const next = [...rows];
  next[index] = { ...rows[index], files };
  return next;
}

function createAssetAppearance(editFiles: (rowId: string, files: number) => void) {
  const editableColumns = columns.map((column): GridColumn<Asset> => ({
    ...column, filterable: column.filterable !== false, sortable: column.sortable !== false,
    resizable: true, movable: true,
    editor: column.id === 'files' ? {
      type: 'number', min: 0, max: 999, step: 1,
      onCommit(row, value) { editFiles(row.id, Number(value)); },
    } : undefined,
  }));
  const readOnlyColumns = editableColumns.map(column => ({ ...column, editor: undefined }));
  return ({ paging, pageSize, ...props }: GridDemoProps, readOnly = false) => ({
    rowHeightMode: 'auto', rowHeight: 38, selectionMode: 'multiple', fitColumnsToWidth: true,
    columnVirtualization: true, ...props, paging: paging && pageSize ? { pageSize } : paging,
    columns: readOnly ? readOnlyColumns : editableColumns, summaries: assetTotals, mountDetail: assetDetail,
  } satisfies Omit<Partial<DataGridOptions<Asset>>, 'rows' | 'store' | 'dataSource'>);
}

function createAssetPageSource() {
  const records = makeRows(2400);
  const byId = new Map(columns.map(column => [column.id, column]));
  const collator = new Intl.Collator('en', { numeric: true });
  return createDataGridPageSource({
    getRowId: getAssetId, pageSize: 48, maxPages: 4,
    async load({ cursor, limit, query, signal }) {
      signal.throwIfAborted();
      const search = query.globalFilter.trim().toLowerCase();
      const values = Object.entries(query.valueFilters).map(([id, filter]) =>
        ({ column: byId.get(id), include: filter.mode === 'include', keys: new Set(filter.keys) }));
      const comparisons = Object.entries(query.comparisons);
      const included = records.filter(row =>
        (!search || columns.some(column => String(column.accessor(row) ?? '').toLowerCase().includes(search))) &&
        query.columnFilters.every(({ id, value }) => {
          const column = byId.get(id);
          return !column || matchesExternalFilter(column.accessor(row), value, column.dataType ?? 'text', 'en');
        }) &&
        comparisons.every(([id, filter]) => {
          const column = byId.get(id);
          return !column || matchesComparison(column.accessor(row), filter, column.dataType ?? 'number');
        }) &&
        values.every(({ column, include, keys }) => {
          if (!column) return true;
          const value = getFilterValue((column.filterValue ?? column.accessor)(row));
          return (!!value && keys.has(value.key)) === include;
        }));
      const sorted = query.sorting.length ? [...included].sort((a, b) => {
        for (const sort of query.sorting) {
          const column = byId.get(sort.id);
          if (!column) continue;
          const left = column.accessor(a), right = column.accessor(b);
          const delta = typeof left === 'number' && typeof right === 'number' ? left - right :
            collator.compare(String(left ?? ''), String(right ?? ''));
          if (delta) return sort.desc ? -delta : delta;
        }
        return 0;
      }) : included;
      const start = Number(cursor ?? 0);
      return { rows: sorted.slice(start, start + limit), before: start ? String(Math.max(0, start - limit)) : null,
        after: start + limit < sorted.length ? String(start + limit) : null };
    },
  });
}

export function mount(host: HTMLElement, props: GridDemoProps = {}) {
  const card = el('section', 'asset-library');
  const toolbar = el('div', 'asset-library-toolbar'),
    searchHost = el('div', 'asset-search');
  const surface = el('div', 'grid-host'),
    summary = el('output', 'asset-library-summary');
  let rows = makeRows(120),
    grouped = false,
    query = '',
    selected = 0;
  let remote = false;
  let source: ReturnType<typeof createAssetPageSource> | undefined;
  let stopSource: (() => void) | undefined;
  let api: DataGridApi<Asset> | undefined;
  let layout: DataGridLayoutState = {};
  let saved: DataGridLayoutState | undefined;
  let activity = '';
  const appearance = createAssetAppearance((rowId, count) => {
    rows = updateFileCount(rows, rowId, count);
    grid.update(settings());
  });
  const group = button('Group by collection', () => {
    grouped = !grouped;
    group.setAttribute('aria-pressed', String(grouped));
    grid.update(settings());
  });
  group.setAttribute('aria-pressed', 'false');
  const scale = button('Load 10,000 rows', () => {
    rows = makeRows(rows.length === 120 ? 10000 : 120);
    scale.textContent = rows.length === 120 ? 'Load 10,000 rows' : 'Use 120 rows';
    grid.update(settings());
    report();
  });
  const sourceButton = button('Use paged source', () => {
    remote = !remote;
    if (remote && !source) { source = createAssetPageSource(); stopSource = source.subscribe(report); }
    sourceButton.setAttribute('aria-pressed', String(remote));
    group.disabled = scale.disabled = remote;
    grid.update(settings());
    report();
  });
  sourceButton.setAttribute('aria-pressed', 'false');
  const restore = button('Restore layout', () => {
    if (saved) { api?.setLayout(saved); activity = 'Layout restored'; report(); }
  });
  restore.disabled = true;
  toolbar.append(searchHost, group, scale, sourceButton, button('Save layout', () => {
    saved = structuredClone(layout);
    restore.disabled = false;
    activity = 'Layout saved';
    report();
  }), restore, button('Export CSV', () => void api?.exportFile('csv')));
  card.append(toolbar, surface, summary);
  host.append(card);
  function report() {
    const count = remote ? (source?.getSnapshot().rows.length ?? 0) + ' paged assets retained' : rows.length.toLocaleString('en') + ' assets';
    summary.textContent = [count, selected + ' selected', activity].filter(Boolean).join(' · ');
  }
  const settings = (): DataGridOptions<Asset> => ({
    ...(remote && source ? { dataSource: source, remoteOperations: { sorting: true, filtering: true } } : { rows }),
    onReady: ready => { api = ready; },
    onLayoutStateChange(state) { layout = state; },
    getRowId: getAssetId,
    ...appearance(props, remote),
    globalFilter: query,
    locale: 'en',
    ariaLabel: 'Asset library',
    exportOptions: {
      fileName: 'assets',
      exporters: { csv: exportDataGridCsv, json: exportDataGridJson, clipboard: copyDataGridCsv, pdf: exportDataGridPdf, xlsx: exportDataGridXlsx },
    },
    grouping: grouped && !remote ? assetGrouping : undefined,
    onSelectionChange(ids) {
      selected = ids.size;
      report();
    },
  });
  const grid = createDataGrid(surface, settings());
  const search = createSearchInput(searchHost, {
    ariaLabel: 'Search assets',
    placeholder: 'Search assets…',
    showSearchIcon: true,
    onChange(value) {
      query = value;
      grid.update(settings());
    },
  });
  report();
  return Object.assign(() => {
    search.dispose();
    grid.dispose();
    stopSource?.();
    source?.dispose();
  }, {
    updateOptions(next: GridDemoProps) {
      props = next;
      grid.update(settings());
    },
  });
}
