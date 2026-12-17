/** Shows how to configure workspace with imports, shared, and nodes. */

import { readFileSync } from 'node:fs';
import { html, ui, text, each, bind } from '../markup.mjs';
import { control as c, form, result } from './shared.mjs';
import { choiceModel, single } from './single.mjs';
import { tabNames } from '../options.mjs';

const navigationSource = readFileSync(new URL('../../src/examples/navigation-rail.ts', import.meta.url), 'utf8');
const navigationModel = navigationSource.slice(navigationSource.indexOf('const destinations'), navigationSource.indexOf('type ExampleProps')).trim();

function navigationExample(component, kind, setting) {
  return {
    imports: "import { createIcon, type IconName, type NavigationItem } from '@fae-suite/ui';",
    shared: navigationModel,
    nodes: [html('div', { class: 'rail-preview' },
      html('div', { class: 'rail-preview-nav' }, c(component, setting)),
      html('div', { class: 'rail-panels' }, each('page', 'v.destinations',
        html('section', { class: 'rail-panel', 'data-navigation-panel': bind('page.id') },
          text('page.id')),
        'page.id')))],
    setup: `const read = createNavigationExample(document, refresh);
return () => ({ destinations, ${setting}: read().${kind} });`,
  };
}

const tabsSource = readFileSync(new URL('../../src/examples/tabs.ts', import.meta.url), 'utf8');
const workflowPanel = tabsSource.slice(tabsSource.indexOf('function createWorkflowPanel'), tabsSource.indexOf('type WorkflowTabOptions')).trim();
const scrollSource = readFileSync(new URL('../../src/examples/scroll-area.ts', import.meta.url), 'utf8');
const scrollText = scrollSource.slice(scrollSource.indexOf('const paragraphs'), scrollSource.indexOf('export function mount')).trim();
const overflowSource = readFileSync(new URL('../../src/examples/overflow.ts', import.meta.url), 'utf8');
const overflowNames = overflowSource.slice(overflowSource.indexOf('const names'), overflowSource.indexOf('export function mount')).trim();

export const workspace = {
  'split-toggle': single('SplitToggle', `const channels = ['All activity', 'Mentions', 'Reminders'];
let selected = channels[0];
let active = true;
return () => ({
  settings: {
    ...readProps(), label: selected, menuLabel: 'Choose notifications', active,
    onActivate() { active = !active; refresh(); },
    items: channels.map(label => ({
      label, checked: label === selected, selectionRole: 'radio' as const,
      action() { selected = label; refresh(); },
    })),
  },
  result: active ? 'Notifications on' : 'Notifications paused',
});`, { previewClass: 'button-preview', output: true }),
  'theme-switch': single('ThemeSwitch', `let value: 'light' | 'dark' = 'dark';
return () => ({
  settings: {
    value,
    onChange(theme: 'light' | 'dark') { value = theme; refresh(); },
  },
  result: value === 'dark' ? 'Dark theme' : 'Light theme',
});`, { output: true }),
  'split-button': single('SplitButton', `const amounts = [1, 5, 10];
let amount = amounts[0];
let total = 0;
const command = (value: number) => 'Add ' + value;
return () => ({
  settings: {
    ...readProps(), label: command(amount), menuLabel: 'Choose amount',
    onActivate() { total += amount; refresh(); },
    items: amounts.map(value => ({
      label: command(value), checked: value === amount, selectionRole: 'radio' as const,
      action() { amount = value; refresh(); },
    })),
  },
  result: 'Total ' + total,
});`, { previewClass: 'button-preview', output: true }),
  toggle: single('ToggleButton', `let active = false;
return () => ({
  settings: {
    ...readProps(), label: 'Pin', content: 'Pin', active,
    onClick() { active = !active; refresh(); },
  },
});`, { previewClass: 'button-preview' }),
  'tab-selector': single('TabSelector', `const readTabs = (() => {
  ${choiceModel(tabNames, 'Collection')}
})();
const options = readTabs().settings.options.map(item => ({ ...item, panel: item.label + ' panel' }));
return () => ({ settings: { ...readTabs().settings, ...readProps(), options } });`, { wide: true }),
  tabs: {
    imports: "import type { ApplicationTabDefinition, ApplicationTabGroup, ApplicationTabsSettings } from '@fae-suite/ui';",
    shared: workflowPanel,
    nodes: [html('div', { class: 'tabs-host' }, ui('ApplicationTabControl', 'v.tabs'), result())],
    setup: `const model = createWorkflowModel(document, refresh);
return () => ({
  result: model.result(),
  tabs: model.settings(),
});`,
  },
  tree: single('CheckTree', `const nodes = [
  { id: 'assets', label: 'Design assets', children: [{ id: 'icons', label: 'Icons' }, { id: 'fonts', label: 'Typefaces' }] },
  { id: 'notes', label: 'Release notes' },
];
let selectedLeafIds: ReadonlySet<string> = new Set(['icons']);
return () => {
  const { filter, ...props } = readProps();
  const query = filter.trim().toLowerCase();
  const leaves = nodes.flatMap(node => node.children ?? [node]);
  const visibleIds = query ? new Set(leaves.filter(node => node.label.toLowerCase().includes(query)).map(node => node.id)) : undefined;
  return { settings: {
    ...props, nodes, selectedLeafIds, visibleIds, initiallyExpandedIds: ['assets'], ariaLabel: 'Collections',
    onSelectionChange(ids: ReadonlySet<string>) { selectedLeafIds = ids; refresh(); },
  } };
};`, { wide: true }),
  'accordion-group': single('AccordionGroup', `const items = [
  { id: 'overview', summary: 'Overview', content: 'Browse the project brief and shared documents.' },
  { id: 'access', summary: 'Access', content: 'Manage who can view and edit this workspace.' },
  { id: 'activity', summary: 'Activity', content: 'Review recent changes to the workspace.' },
];
return () => ({ settings: {
  label: 'Project settings', items, defaultExpandedIds: ['overview'],
} });`, { wide: true }),
  accordion: {
    nodes: [html('div', { class: 'accordion-stack' }, each('section', 'v.sections', ui('Accordion', 'section'), 'section.summary'))],
    setup: `const sections = [
  { summary: 'Overview', content: 'Browse the project brief and shared documents.' },
  { summary: 'Access', content: 'Manage who can view and edit this workspace.', arrowPosition: 'right' as const },
  { summary: 'Activity', content: 'Review recent changes to the workspace.' },
];
let open = 0;
return () => ({ sections: sections.map((section, index) => ({
  ...section, open: open === index,
  onOpenChange(expanded: boolean) { open = expanded ? index : -1; refresh(); },
})) });`,
  },
  'hamburger-menu': navigationExample('HamburgerMenu', 'hamburger', 'rail'),
  'sidebar-navigation': navigationExample('SidebarNavigation', 'sidebar', 'settings'),
  resize: {
    nodes: [html('div', { class: 'split-demo', 'data-part': 'panes', style: bind('v.layout') },
      html('section', {}, text('v.first')),
      html('div', { class: 'split-divider', 'data-part': 'divider' }, c('Splitter', 'splitter')),
      html('section', {}, text('v.second')))],
    setup: `let ratio = 0.5, previous = ratio;
return () => {
  const props = readProps();
  if (props.ratio !== previous) ratio = previous = props.ratio;
  ratio = Math.max(props.minRatio, Math.min(props.maxRatio, ratio));
  const vertical = props.direction === 'vertical';
  const tracks = \`minmax(0, \${ratio}fr) auto minmax(0, \${1 - ratio}fr)\`;
  const extent = vertical ? 'clientWidth' : 'clientHeight';
  return {
    first: Math.round(ratio * 100) + '%',
    second: 100 - Math.round(ratio * 100) + '%',
    layout: {
      gridTemplateColumns: vertical ? tracks : 'minmax(0, 1fr)',
      gridTemplateRows: vertical ? 'minmax(0, 1fr)' : tracks,
    },
    splitter: {
      ...props, ratio, label: 'Resize panes',
      getContainerSize: () => (find('panes')?.[extent] ?? 0) - (find('divider')?.[extent] ?? 0),
      onRatioChange(next: number) { ratio = next; refresh(); },
    },
  };
};`,
  },
  overflow: {
    nodes: [form('', html('div', { class: 'overflow-demo' },
      ui('HorizontalOverflowScroller', 'v.horizontal',
        html('div', { class: 'overflow-samples', 'data-part': 'row' }, each('name', 'v.names', html('span', { class: 'overflow-item' }, text('name')))))))],
    setup: `${overflowNames}
return () => ({ names, horizontal: { content: find('row') ?? '' } });`,
  },
  'scroll-area': {
    nodes: [form('',
      html('div', { class: 'scroll-sample' },
        ui('ScrollArea', 'v.vertical',
          html('article', { class: 'scroll-document', 'data-part': 'article' },
            html('h2', {}, 'Reading a long document'),
            each('paragraph', 'v.paragraphs', html('p', {}, text('paragraph')), 'paragraph')))))],
    setup: `${scrollText}
return () => ({ paragraphs, vertical: { content: find('article') ?? '' } });`,
  },
};
