/** Shows how to configure overlays with menus, text, and toasts. */

import { readFileSync } from 'node:fs';
import { html, ui, each } from '../markup.mjs';
import { button, result } from './shared.mjs';
import { single } from './single.mjs';

const toastSource = readFileSync(new URL('../../src/examples/toasts.ts', import.meta.url), 'utf8');
const toastModel = toastSource.slice(toastSource.indexOf('function createNotificationExample'), toastSource.indexOf('export function mount')).trim();

export const overlays = {
  'color-picker-popover': single('ColorPickerPopover', `let open = false;
let value = 'var(--accent-color)';
let result = 'Current color: ' + value;
let anchor = { x: 0, y: 0 };
return () => ({ open, result, show() {
  const bounds = find('trigger')?.getBoundingClientRect();
  if (bounds) anchor = { x: bounds.left, y: bounds.bottom };
  open = true;
  refresh();
}, settings: {
  ...readProps(), anchor, value, ariaLabel: 'Accent color',
  onChange(next: string) { value = next; result = 'Previewing ' + next; refresh(); },
  onApply(next: string) { value = next; result = 'Applied ' + next; refresh(); },
  onClose() { open = false; refresh(); },
} });`, { openLabel: 'Choose accent color', trigger: 'Choose accent color', output: true }),
  menus: single('ContextMenuRegion', `let location = 'Inbox';
let pinned = false;
return () => ({
  result: 'Notes.md in ' + location + (pinned ? ' (pinned)' : ''),
  settings: {
    label: 'Right-click or press Shift+F10 for file actions',
    text: 'Right-click here or press Shift+F10',
    items: [
      { label: 'Pin', checked: pinned, action() { pinned = !pinned; refresh(); } },
      { label: 'Move to', submenu: ['Inbox', 'Archive'].map(label => ({
        label, disabled: label === location, action() { location = label; refresh(); },
      })) },
    ],
  },
});`, { wide: true, output: true }),
  toasts: {
    imports: "import { createToastQueue, type ToastSettings } from '@fae-suite/ui';",
    shared: toastModel,
    nodes: [html('div', { class: 'compact-preview' }, button('Show toast', 'v.save()'), result(),
      html('div', { class: 'notification-stack', 'aria-live': 'polite' },
      each('toast', 'v.toasts', ui('Toast', 'toast.settings'), 'toast.id')))],
    setup: 'return createNotificationExample(refresh);',
  },
};
