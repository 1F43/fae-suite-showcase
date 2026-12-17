/** Manages focus entry, pointer gestures, and focus exit for project preview. */

import '@fae-suite/grid/dom.css';
import '@fae-suite/docking/browser.css';
import { createDataGrid, createPropertyGrid, type DataGridOptions, type PropertyGridItem, type PropertyGridOptions } from '@fae-suite/grid';
import { createSearchInput } from '@fae-suite/ui';
import { createSplitview, createDockLeaf, createDockRow, createDockColumn } from '@fae-suite/docking';
import { componentExamples, type Example } from './component-examples';
import { stream } from './live';

export function mount(host: HTMLElement) {
  const list = document.createElement('div');
  list.className = 'project-overview';
  list.innerHTML = '<div class="project-filter"></div><div class="project-list"></div>';
  const detail = document.createElement('div');
  detail.className = 'project-inspector';
  detail.innerHTML = '<div></div>';
  const split = createSplitview(host, [
    { id: 'controls', title: 'Components', minimumWidth: 282, minimumHeight: 212, mount(el) { el.append(list); } },
    { id: 'details', title: 'Properties', minimumWidth: 235, minimumHeight: 240, mount(el) { el.append(detail); } },
  ]);
  let stacked: boolean | undefined;
  function arrange() {
    const narrow = host.clientWidth < 580;
    if (stacked === narrow) return;
    stacked = narrow;
    const panels = narrow ? createDockColumn : createDockRow;
    split.setLayout(panels(narrow ? .4 : .61, createDockLeaf('controls'), createDockLeaf('details')));
  }
  arrange();
  const observer = new ResizeObserver(arrange);
  observer.observe(host);

  const rows = componentExamples();
  let current = rows.find(row => row.name === 'Number input')!;
  let query = '';
  const mounted = new Map<Example, ReturnType<Example['mount']>>();
  const schemas = new WeakMap<Example, PropertyGridItem[]>();

  function select(row: Example) {
    if (current === row) return;
    current = row;
    grid.update(gridOptions());
    inspector.update(properties());
  }
  function change(row: Example, patch: Example['values']) {
    row.set(patch);
    row.edits++;
    row.lastEdit = Object.keys(patch).map(key => row.schema.find(item => item.id === key)?.label ?? key).join(', ');
    mounted.get(row)?.refresh();
    if (current === row) inspector.update(properties());
    else select(row);
  }
  function properties(): PropertyGridOptions {
    const row = current;
    const fields = Object.entries(row.initial);
    const details = [
      ['Component', row.name], ['Category', row.group], ['Editable fields', row.schema.length],
      ['Edits', row.edits], ['Last field edited', row.lastEdit ?? 'None yet'],
      ['Changed fields', fields.filter(([key, value]) => row.values[key] !== value).length],
    ] as [string, string | number][];
    if (row.name === 'Code input') {
      const characters = String(row.values.value).length;
      const remaining = Number(row.values.length) - characters;
      details.push(['Filled slots', characters], ['Empty slots', remaining],
        ['Accepted input', row.values.alphanumeric ? 'Letters and digits' : 'Digits'],
        ['Entry state', remaining ? 'Incomplete' : 'Complete']);
    }
    let schema = schemas.get(row);
    if (!schema) {
      schema = [...row.schema, ...details.map(([label], index) =>
        ({ id: 'status-' + index, label, category: 'Current state', editor: 'readonly' as const }))];
      schemas.set(row, schema);
    }
    const values = { ...row.values, ...Object.fromEntries(details.map(([, value], index) => ['status-' + index, value])) };
    return { ariaLabel: 'Component properties', schema, values, searchable: true,
      searchPlaceholder: 'Find a property…',
      onValueChange(key, value) {
        if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
          const pause = key === 'value' && row.values.live === true;
          change(row, pause ? { [key]: value, live: false } : { [key]: value });
        }
      } };
  }
  const columns: DataGridOptions<Example>['columns'] = [
    { id: 'name', header: 'Component', accessor: row => row.name, sortable: true, resizable: true, filterable: true,
      size: 120, minSize: 86, wrapLines: 2 },
    { id: 'group', header: 'Group', accessor: row => row.group, sortable: true, resizable: true, filterable: true,
      size: 90, minSize: 68, hideBelowWidth: 410 },
    { id: 'preview', header: '', accessor: row => row.name, filterable: false, grow: 1, minSize: 160,
      mountCell(el, { row }) {
        const slot = el.appendChild(document.createElement('div'));
        slot.className = 'control-example';
        const activate = () => select(row);
        slot.addEventListener('focusin', activate);
        slot.addEventListener('pointerdown', activate, true);
        const control = row.mount(slot, patch => change(row, patch));
        mounted.set(row, control);
        return { update() {}, dispose() {
          if (mounted.get(row) === control) mounted.delete(row);
          control.dispose();
          slot.remove();
        } };
      } },
  ];
  function gridOptions(): DataGridOptions<Example> {
    return { rows, getRowId: row => row.name, columns, globalFilter: query, noResultsContent: 'No matching components.',
      initialLayout: { sorting: [{ id: 'group', desc: false }] },
      ariaLabel: 'UI components', fitColumnsToWidth: true, selectionMode: 'single', rowHeightMode: 'auto',
      selectedRowIds: new Set([current.name]), onSelectionChange(_, { row }) { select(row); } };
  }
  const inspector = createPropertyGrid(detail.querySelector('div')!, properties());
  const grid = createDataGrid(list.querySelector('.project-list')!, gridOptions());
  const search = createSearchInput(list.querySelector('.project-filter')!, {
    ariaLabel: 'Find a component', placeholder: 'Find a component…', clearable: true,
    onChange(value) { query = value; grid.update(gridOptions()); },
  });
  const liveRows = rows.filter(row => row.values.live);
  let elapsed = 0;
  const stop = stream(host, 75, dt => {
    elapsed += dt / 1000;
    for (const row of liveRows) {
      if (!row.values.live) continue;
      const max = Number(row.values.max);
      const phase = elapsed * Number(row.values.rate);
      const value = row.name === 'Meter' ? Math.round(max * (.62 + .26 * Math.sin(phase * .105)))
        : Math.round((62 + phase) % (max + 1));
      if (value === row.values.value) continue;
      row.set({ value });
      mounted.get(row)?.refresh();
      if (row === current && !detail.contains(document.activeElement)) inspector.update(properties());
    }
  });
  detail.addEventListener('focusout', event => {
    if (!detail.contains(event.relatedTarget as Node | null)) inspector.update(properties());
  });
  return () => { stop(); observer.disconnect(); search.dispose(); inspector.dispose(); grid.dispose(); split.dispose(); };
}
