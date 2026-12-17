/** Mounts the guide preview and refreshes its example when readers change a control. */

import '@fae-suite/grid/dom.css';
import { createDataGrid, createPropertyGrid, type PropertyGridOptions } from '@fae-suite/grid';
import { createAccordion, createDatePicker, createNumberInput, createScrollArea, createSidebarNavigation,
  type DateOrTimeSettings, type TemporalRange } from '@fae-suite/ui';

const controls = [
  { name: 'Number input', group: 'Editing', keyboard: 'Up / Down' },
  { name: 'Search input', group: 'Editing', keyboard: 'Escape' },
  { name: 'Tab selector', group: 'Navigation', keyboard: 'Left / Right' },
  { name: 'Navigation menu', group: 'Navigation', keyboard: 'Down' },
];
const navigationControls = [
  { name: 'Breadcrumbs', group: 'Navigation', keyboard: 'Tab' },
  { name: 'Menu bar', group: 'Navigation', keyboard: 'Left / Right' },
  { name: 'Sidebar Navigation', group: 'Navigation', keyboard: 'Tab' },
  { name: 'Hamburger Menu', group: 'Navigation', keyboard: 'Enter' },
];

function filterExample(host: HTMLElement) {
  const expanded = !!host.closest('.demo-docs');
  const rows = [...controls, ...navigationControls.slice(0, expanded ? navigationControls.length : 2)];
  return createDataGrid(host, {
    ariaLabel: 'Filterable component list', rows, fitColumnsToWidth: true, getRowId: row => row.name,
    columns: [
      { id: 'name', header: 'Component', accessor: row => row.name, grow: 1, minSize: 106, sortable: true, resizable: true },
      { id: 'group', header: 'Group', accessor: row => row.group, size: 94, sortable: true, resizable: true },
      ...(expanded ? [{ id: 'keyboard', header: 'Keyboard', accessor: (row: typeof rows[number]) => row.keyboard,
        size: 150, hideBelowWidth: 430, resizable: true }] : []),
    ],
  }).dispose;
}

function shortcutsExample(host: HTMLElement) {
  return disclosures(host, [
    ['Move between headers', 'Use Left and Right in a tab list. Home and End move to the first or last tab.'],
    ['Open a library menu', 'Focus its chevron and press Down to open the dropdown and focus its first link.'],
    ['Return to your place', 'Press Escape to close the dropdown and return focus to its trigger.'],
  ]);
}

function disclosures(host: HTMLElement, groups: [string, string][]) {
  const accordions = groups.map(([summary, content], index) => createAccordion(host, { summary, content, defaultOpen: index === 0 }));
  return () => accordions.forEach(accordion => accordion.dispose());
}

function workspaceExample(host: HTMLElement) {
  return disclosures(host, [
    ['Group tabs', 'Drag a tab onto the center target to place it alongside the tabs in that pane.'],
    ['Split a pane', 'Drop the tab near an edge, then drag the divider to resize the two panes.'],
    ['Auto-hide a tool', 'Use the group menu to move a tool to a rail. Select its tab on the rail to bring it back.'],
  ]);
}

function chartExample(host: HTMLElement) {
  return disclosures(host, [
    ['Compare series', 'Move the pointer over a pane to see the time and values at that point. The linked panes follow the same time position.'],
    ['Zoom a value scale', 'Scroll or drag on the vertical axis to adjust the value range for that pane.'],
    ['Move through time', 'Drag the plot to move backward or forward. Double-click the plot to restore the initial range.'],
  ]);
}

function propertiesExample(host: HTMLElement) {
  host.replaceChildren();
  const field = host.appendChild(document.createElement('div'));
  const grid = host.appendChild(document.createElement('div'));
  grid.className = 'guide-property-table';
  let value = 24, step = 2;
  const fieldOptions = () => ({ ariaLabel: 'Sample row count', value, step, min: 0, max: 100,
    onChange(next: number) { value = next; refresh(); } });
  const schema: PropertyGridOptions['schema'] = [
    { id: 'value', label: 'Value', editor: 'number', min: 0, max: 100 },
    { id: 'step', label: 'Step', editor: 'number', min: 1, max: 10 },
  ];
  const gridOptions = (): PropertyGridOptions => ({ schema, ariaLabel: 'Number Input properties', values: { value, step },
    onValueChange(id, next) {
      if (typeof next !== 'number') return;
      if (id === 'value') value = next;
      if (id === 'step') step = next;
      refresh();
    } });
  const input = createNumberInput(field, fieldOptions());
  const inspector = createPropertyGrid(grid, gridOptions());
  function refresh() { input.update(fieldOptions()); inspector.update(gridOptions()); }
  return () => { inspector.dispose(); input.dispose(); };
}

function datesExample(host: HTMLElement) {
  host.replaceChildren();
  const field = host.appendChild(document.createElement('div'));
  const dates = host.appendChild(document.createElement('dl'));
  dates.innerHTML = '<div><dt>Start date</dt><dd></dd></div><div><dt>End date</dt><dd></dd></div><div><dt>Calendar days</dt><dd></dd></div>';
  const [start, end, days] = dates.querySelectorAll('dd');
  let value: TemporalRange = { start: '2027-01-12', end: '2027-01-17' };
  const format = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' });
  const settings = (): DateOrTimeSettings<'range'> => ({ ariaLabel: 'Sample date range', mode: 'range', value,
    onChange(next) { value = next; picker.update(settings()); paint(); } });
  const picker = createDatePicker(field, settings());
  function paint() {
    start.textContent = value.start ? format.format(new Date(value.start)) : '—';
    end.textContent = value.end ? format.format(new Date(value.end)) : '—';
    days.textContent = value.start && value.end ? String((Date.parse(value.end) - Date.parse(value.start)) / 86400000 + 1) : '—';
  }
  paint();
  return picker.dispose;
}

export function mount(host: HTMLElement) {
  const pages = Array.from(host.querySelectorAll<HTMLElement>('[data-guide]'));
  const items = pages.map(page => ({
    id: page.dataset.guide!, label: page.querySelector('strong')!.textContent!,
    keywords: page.textContent ?? '',
  }));
  const reader = document.createElement('div');
  reader.className = 'guide-reader';
  const rail = reader.appendChild(document.createElement('div'));
  const panel = reader.appendChild(document.createElement('div'));
  panel.className = 'guide-content';
  const content = document.createElement('div');
  const scrollArea = createScrollArea(panel, { content, viewportClassName: 'guide-article-scroll' });
  const viewport = panel.querySelector<HTMLElement>('.guide-article-scroll')!;
  viewport.tabIndex = 0;
  viewport.setAttribute('role', 'region');
  viewport.setAttribute('aria-label', 'Guide article');
  const examples = { filter: filterExample, shortcuts: shortcutsExample, workspace: workspaceExample,
    chart: chartExample, properties: propertiesExample, dates: datesExample };
  let id = 'index';
  let stop = () => {};
  const settings = () => ({
    ariaLabel: 'Guide topics', items, activeId: id, showIcons: false,
    search: { ariaLabel: 'Find a guide', placeholder: 'Find a guide…' },
    onSelect(next: string) {
      if (next === id) return;
      id = next;
      navigation.update(settings());
      show();
    },
  });
  const navigation = createSidebarNavigation(rail, settings());
  function show() {
    stop();
    const page = pages.find(page => page.dataset.guide === id)!;
    page.hidden = false;
    content.replaceChildren(page);
    viewport.scrollTop = 0;
    const slot = page.querySelector<HTMLElement>('[data-example]');
    const example = examples[slot?.dataset.example as keyof typeof examples];
    stop = slot && example ? example(slot) : () => {};
  }
  host.replaceChildren(reader);
  show();
  return () => { stop(); navigation.dispose(); scrollArea.dispose(); reader.remove(); };
}
