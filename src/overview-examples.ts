/** Manages value changes and click actions for overview examples. */

import type { DataGridOptions } from '@fae-suite/grid';
import type { DataGridQueryState, DataGridRemoteFilterOptionsSource } from '@fae-suite/grid/data';
import type { DockGroupData } from '@fae-suite/docking';
import { createActionButton, createChoiceToggle, createScrollArea, createSearchInput, createSlimLoader, createTypeTable } from '@fae-suite/ui';
import { examples } from './catalog';
import { tree } from './gallery/tree';

function searchable(host: HTMLElement, label: string) {
  host.innerHTML = '<div class="additional-toolbar"></div><div class="additional-content"></div>';
  const toolbar = host.querySelector<HTMLElement>('.additional-toolbar')!;
  const content = host.querySelector<HTMLElement>('.additional-content')!;
  const filter = (onChange: (value: string) => void) =>
    createSearchInput(toolbar, { ariaLabel: label, placeholder: label + '…', clearable: true, onChange });
  return { content, filter, toolbar };
}

async function catalog(host: HTMLElement) {
  const [{ createDataGrid }, { createDataGridPageSource, getFilterValue, matchesExternalFilter, matchesComparison }] =
    await Promise.all([import('@fae-suite/grid'), import('@fae-suite/grid/data'), import('@fae-suite/grid/dom.css')]);
  const { content, filter, toolbar } = searchable(host, 'Search component checks');
  const components = examples.filter(item => item.pkg === 'ui' || item.pkg === 'ui/react');
  const rows = ['Render', 'Keyboard', 'Pointer', 'Accessible name'].flatMap(check =>
    ['Light', 'Dark'].flatMap(theme =>
      ['Chrome', 'Firefox', 'Safari'].flatMap(browser =>
        ['TypeScript', 'React', 'Vue', 'Angular', 'Web Components'].flatMap(framework =>
          components.map(item => ({
            id: [item.id, check, theme, browser, framework].join('/'),
            title: item.title, group: item.group, framework, browser, theme, check,
          }))))));
  type CatalogRow = typeof rows[number];
  let query = '';
  const getRowId = (row: CatalogRow) => row.id;
  const columns: DataGridOptions<CatalogRow>['columns'] = [
    { id: 'component', header: 'Component', accessor: row => row.title, grow: 1, minSize: 125, sortable: true, resizable: true },
    { id: 'check', header: 'Check', accessor: row => row.check, grow: 1, minSize: 100, sortable: true, resizable: true },
    { id: 'group', header: 'Group', accessor: row => row.group, grow: 1, hideBelowWidth: 760, sortable: true, resizable: true },
    { id: 'framework', header: 'Framework', accessor: row => row.framework, grow: 1, hideBelowWidth: 620, sortable: true, resizable: true },
    { id: 'browser', header: 'Browser', accessor: row => row.browser, grow: 1, hideBelowWidth: 540, sortable: true, resizable: true },
    { id: 'theme', header: 'Theme', accessor: row => row.theme, grow: 1, hideBelowWidth: 440, sortable: true, resizable: true },
  ];
  const accessors = new Map(columns.map(column => [column.id, column.accessor]));
  const collator = new Intl.Collator('en', { numeric: true });
  function matching(state: DataGridQueryState) {
    const text = state.globalFilter.trim().toLowerCase();
    const valueFilters = Object.entries(state.valueFilters).map(([id, filter]) =>
      ({ read: accessors.get(id), include: filter.mode === 'include', keys: new Set(filter.keys) }));
    return rows.filter(row =>
      (!text || columns.some(column => String(column.accessor(row)).toLowerCase().includes(text))) &&
      state.columnFilters.every(({ id, value }) =>
        matchesExternalFilter(accessors.get(id)?.(row), value, 'text', 'en')) &&
      Object.entries(state.comparisons).every(([id, comparison]) =>
        matchesComparison(accessors.get(id)?.(row), comparison, 'text')) &&
      valueFilters.every(({ read, include, keys }) => {
        const value = getFilterValue(read?.(row));
        return (!!value && keys.has(value.key)) === include;
      }));
  }
  const filterOptionsSource: DataGridRemoteFilterOptionsSource<CatalogRow> = {
    async load({ columnId, search, query, cursor, pageSize, signal }) {
      signal.throwIfAborted();
      const read = accessors.get(columnId);
      const distinct = new Map<string, { key: string; label: string; value: unknown; count: number }>();
      const text = search.trim().toLowerCase();
      for (const row of matching(query)) {
        const value = read?.(row);
        const option = getFilterValue(value);
        if (!option || !option.label.toLowerCase().includes(text)) continue;
        const existing = distinct.get(option.key);
        if (existing) existing.count++;
        else distinct.set(option.key, { ...option, value, count: 1 });
      }
      const sorted = [...distinct.values()].sort((a, b) => collator.compare(a.label, b.label));
      const start = Number(cursor ?? 0), next = start + pageSize;
      return { items: sorted.slice(start, next), nextCursor: next < sorted.length ? String(next) : undefined };
    },
  };
  const source = createDataGridPageSource<CatalogRow>({
    getRowId, pageSize: 32, maxPages: 5,
    async load({ cursor, limit, query, signal }) {
      await new Promise<void>((resolve, reject) => {
        signal.throwIfAborted();
        const timer = window.setTimeout(() => {
          signal.removeEventListener('abort', cancel);
          resolve();
        }, 360);
        function cancel() {
          window.clearTimeout(timer);
          reject(signal.reason);
        }
        signal.addEventListener('abort', cancel, { once: true });
      });
      const results = matching(query);
      if (query.sorting.length) results.sort((a, b) => {
        for (const { id, desc } of query.sorting) {
          const read = accessors.get(id);
          if (!read) continue;
          const order = collator.compare(String(read(a)), String(read(b)));
          if (order) return desc ? -order : order;
        }
        return 0;
      });
      const start = Number(cursor ?? 0), next = start + limit;
      return {
        rows: results.slice(start, next),
        before: start ? String(Math.max(0, start - limit)) : null,
        after: next < results.length ? String(next) : null,
      };
    },
  });
  const modes = [{ label: 'Infinite scroll', value: 'scroll' }, { label: 'Pages', value: 'pages' }] as const;
  let mode: typeof modes[number]['value'] = 'scroll';
  const initialLoaderHost = document.createElement('div');
  const initialLoader = createSlimLoader(initialLoaderHost, { label: 'Loading matching checks' });
  const options = (): DataGridOptions<CatalogRow> => {
    const common = { ariaLabel: 'Component test matrix', getRowId, columns, globalFilter: query, fitColumnsToWidth: true };
    return mode === 'scroll'
      ? { ...common, paging: { mode: 'infinite', defaultPageSize: 8 }, dataSource: source,
          remoteOperations: { filtering: true, sorting: true }, filterOptionsSource, loadingContent: initialLoaderHost }
      : { ...common, rows, paging: { defaultPageSize: 8, pageSizes: [8, 16, 32] } };
  };
  const grid = createDataGrid(content, options());
  const search = filter(value => { query = value; grid.update(options()); });
  const selector = toolbar.appendChild(document.createElement('div'));
  const toggleSettings = () => ({
    options: modes, value: mode, ariaLabel: 'Catalog paging mode',
    onChange(value: typeof mode) {
      mode = value;
      toggle.update(toggleSettings());
      grid.update(options());
    },
  });
  const toggle = createChoiceToggle(selector, toggleSettings());
  return () => {
    toggle.dispose(); search.dispose(); grid.dispose(); source.dispose();
    initialLoader.dispose();
  };
}

async function placements(host: HTMLElement) {
  const [{ createDock, createDockLeaf, createDockRow }] = await Promise.all([import('@fae-suite/docking'), import('@fae-suite/docking/browser.css')]);
  const toolbar = host.appendChild(document.createElement('div'));
  toolbar.className = 'additional-toolbar placement-toolbar';
  const workspace = host.appendChild(document.createElement('div'));
  workspace.className = 'additional-content';
  const leaf = createDockLeaf<string, DockGroupData>;
  const narrow = () => workspace.clientWidth < 560;
  const layout = () => narrow() ? leaf(['Workspace', 'Inspector']) : createDockRow(.56, leaf('Workspace'), leaf('Inspector'));
  const dock = createDock(workspace, {
    layout: layout(),
    panels: {
      Workspace: { mount(el) {
        const content = document.createElement('div');
        content.className = 'placement-instructions';
        content.innerHTML = '<strong>Panel placement</strong><p>Use the actions above to move Inspector. Its selected components stay with the panel when it moves.</p><p>You can also drag its tab to another group or use the group menu.</p>';
        return { dispose: createScrollArea(el, { content }).dispose };
      } },
      Inspector: { mount(el) { return { dispose: tree(el) }; } },
    },
    appearance: { showClose: false, showAddButton: false, showGroupPin: true, tabOverflow: 'wrap' },
  });
  const actions = [
    ['Float inspector', () => dock.floatGroup('Inspector', {
      x: Math.round(workspace.clientWidth * .12), y: 20,
      width: Math.round(workspace.clientWidth * (narrow() ? .75 : .46)), height: Math.min(305, workspace.clientHeight - 40),
    })],
    ['Dock inspector', () => dock.dockPanel('Inspector')],
    ['Auto-hide inspector', () => dock.autoHide('Inspector', 'right')],
  ] as const;
  const controls = actions.map(([label, onClick]) => createActionButton(toolbar, { kind: 'standard', content: label, onClick }));
  let stacked = narrow();
  const observer = new ResizeObserver(() => {
    if (stacked === narrow()) return;
    stacked = narrow();
    dock.syncLayout(layout());
  });
  observer.observe(workspace);
  return () => { observer.disconnect(); controls.forEach(control => control.dispose()); dock.dispose(); };
}

function reference(host: HTMLElement) {
  const { content, filter } = searchable(host, 'Search menu options');
  content.classList.add('additional-reference');
  const rows = [
    { property: 'ariaLabel', type: 'string', description: 'Accessible name for the navigation landmark.', required: true },
    { property: 'groups', type: 'readonly NavigationMenuGroup[]', description: 'Headings and the links each dropdown contains.', required: true },
    { property: 'align', type: '"start" | "center" | "end"', description: 'Align the dropdown against its trigger.' },
    { property: 'openDelay', type: 'number', defaultValue: '200', description: 'Milliseconds to wait before opening on mouse hover.' },
    { property: 'closeDelay', type: 'number', defaultValue: '150', description: 'Milliseconds to wait before closing when the pointer leaves.' },
  ];
  const settings = (globalFilter = '') => ({ rows, globalFilter, ariaLabel: 'Navigation Menu API' });
  const grid = createTypeTable(content, settings());
  const search = filter(query => grid.update(settings(query)));
  return () => { search.dispose(); grid.dispose(); };
}

export async function mountSupplement(host: HTMLElement, id: 'charts' | 'grid' | 'docking' | 'docs') {
  if (id === 'charts') return (await import('./energy')).mount(host);
  if (id === 'grid') return catalog(host);
  if (id === 'docking') return placements(host);
  return reference(host);
}
