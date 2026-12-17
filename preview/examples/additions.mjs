/** Shows how to configure additions with nodes, setup, and ARIA label. */

import { html } from '../markup.mjs';
import { control, field, form, result } from './shared.mjs';
import { single, value } from './single.mjs';

export const additions = {
  'menu-bar': {
    nodes: [html('div', { class: 'compact-preview' }, control('MenuBar', 'menu'), result())],
    setup: `let result = '';
let guides = true;
function report(message: string) { result = message; refresh(); }
return () => ({ result, menu: {
  ariaLabel: 'Document commands',
  menus: [
    { ...readProps(), label: 'Document', items: [{ label: 'New draft', action: () => report('Draft created') },
      { separator: true }, { label: 'Export', submenu: [
        { label: 'Text', action: () => report('Exported as text') },
        { label: 'Markdown', action: () => report('Exported as Markdown') },
      ] }] },
    { label: 'View', items: [{ label: 'Show guides', checked: guides,
      action() { guides = !guides; report(guides ? 'Guides visible' : 'Guides hidden'); } }] },
  ],
} });`,
  },
  'navigation-menu': {
    nodes: [control('NavigationMenu', 'menu')],
    setup: `const menu = { ariaLabel: 'Browse components', groups: [
  { label: 'Inputs', links: [
    { label: 'Search input', href: '#search', description: 'Find text in a collection.' },
    { label: 'Combo box', href: '#combo-box', description: 'Search and select an option.' },
  ] },
  { label: 'Layout', links: [
    { label: 'Accordion', href: '#accordion', description: 'Expand sections of content.' },
    { label: 'Splitter', href: '#resize', description: 'Resize neighboring panes.' },
  ] },
] };
return () => ({ menu });`,
  },
  'one-time-password': single('OneTimePassword', `let value = '';
return () => {
  const { length, alphanumeric, ...props } = readProps();
  const entered = (alphanumeric ? value : value.replace(/\\D/g, '')).slice(0, length);
  return { settings: { ...props, value: entered, label: 'One-time code', length, alphanumeric,
    onChange(next: string) { value = next; refresh(); } } };
};`),
  'password-input': single('PasswordInput', value("''", "label: 'Password', "), { wide: true }),
  'multi-toggle': {
    nodes: [form('', field('Shared color', control('MultiToggle', 'shared')),
      field('Per-option colors', control('MultiToggle', 'perOption')))],
    setup: `let shared = ['notes', 'guides'];
let perOption = ['notes', 'guides', 'comments'];
const options = [
  { label: 'Notes', value: 'notes' },
  { label: 'Guides', value: 'guides' },
  { label: 'Comments', value: 'comments' },
];
const optionColors = [options[0],
  { ...options[1], color: 'var(--preview-forest)' },
  { ...options[2], color: 'var(--preview-slate)' },
];
return () => ({
  shared: {
    ariaLabel: 'Shared color', options, value: shared,
    onChange(next: string[]) { shared = next; refresh(); },
  },
  perOption: {
    ariaLabel: 'Per-option colors', options: optionColors, value: perOption, color: 'var(--preview-plum)',
    onChange(next: string[]) { perOption = next; refresh(); },
  },
});`,
  },
  separator: {
    nodes: [form('',
      html('div', { class: 'separator-example' }, 'Draft', control('Separator', 'vertical'), 'Edited today'),
      control('Separator', 'horizontal'), html('div', {}, 'Shared with the project team'))],
    setup: `const vertical = { orientation: 'vertical' as const, decorative: true };
return () => ({ vertical, horizontal: {} });`,
  },
};
