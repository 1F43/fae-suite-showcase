/** Shows composition with activate handling in a working example. */

import { readFileSync } from 'node:fs';
import { bind, html, text, ui } from '../markup.mjs';
import { button, form, result } from './shared.mjs';
import { single } from './single.mjs';

const groupButtons = html('div', { 'data-part': 'buttons' },
  button('First', 'v.first()', { disabled: bind('v.atStart') }),
  button('Previous', 'v.previous()', { disabled: bind('v.atStart') }),
  button('Next', 'v.next()', { disabled: bind('v.atEnd') }));
const groupExample = readFileSync(new URL('../../src/examples/button-group.ts', import.meta.url), 'utf8');
const groupModel = groupExample.slice(groupExample.indexOf('function createPager'), groupExample.indexOf('export function mount'));
const cardContent = html('div', { class: 'review-card-content', 'data-part': 'review' },
  html('h2', {}, 'Design review'),
  html('p', {}, '8 documents ready for review'));
const exportDetails = html('div', { class: 'export-details', 'data-part': 'details' },
  ui('TextField', 'v.fileName'));

export const composition = {
  'progress-bar': single('ProgressBar', `return () => {
  return { settings: { ...readProps(), label: 'Export progress', max: 100 } };
};`, { label: 'Export progress' }),
  breadcrumbs: single('Breadcrumbs', `let result = '';
const items = ['Workspace', 'Projects', 'Design library', 'Templates', 'Review'].map((label, index) => ({
  label,
  icon: index === 0 ? 'DocumentIcon' as const : undefined,
  onActivate() { result = 'Selected ' + label; refresh(); },
}));
return () => ({ settings: { label: 'Project location', items }, result });`, { wide: true, output: true }),
  section: single('Section', `const settings = {
  title: 'Export settings', subtitle: 'Design library', icon: 'SettingsIcon' as const,
  content: 'Your export includes the selected collections and their file metadata.',
};
return () => ({ settings });`, { wide: true }),
  'button-group': {
    shared: groupModel,
    nodes: [html('div', { class: 'button-preview page-controls' }, ui('ButtonGroup', 'v.settings', groupButtons), result())],
    setup: `const read = createPager(refresh);
return () => ({ ...read(), settings: { label: 'Pages', content: find('buttons') } });`,
  },
  card: {
    nodes: [form('', ui('Card', 'v.settings', cardContent), result())],
    setup: `let result = '';
return () => {
  const { interactive, ...appearance } = readProps();
  return { settings: {
    ...appearance, content: find('review'), label: 'Open design review',
    onActivate: interactive ? () => { result = 'Opened design review'; refresh(); } : undefined,
  }, result };
};`,
  },
  collapse: {
    nodes: [form('',
      html('div', { class: 'toolbar' }, button('Export details', 'v.toggle()',
        { 'aria-controls': 'export-details', 'aria-expanded': bind('v.settings.open') })),
      ui('Collapse', 'v.settings', exportDetails))],
    setup: `let open = true;
let fileName = 'design-library.csv';
function toggle() { open = !open; refresh(); }
return () => ({
  settings: { id: 'export-details', open, content: find('details') },
  fileName: { label: 'File name', value: fileName, onChange(value: string) { fileName = value; refresh(); } },
  toggle,
});`,
  },
};
