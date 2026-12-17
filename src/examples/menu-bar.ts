/** Shows how to configure menu bar with checked, ARIA label, and menus. */

import { createMenuBar } from '@fae-suite/ui';
import { el } from '../view';

export function mount(host: HTMLElement, props: { disabled?: boolean } = {}) {
  const card = el('div', 'compact-preview');
  host.append(card);
  const result = el('output', 'value');
  const guides = {
    label: 'Show guides',
    checked: true,
    action() {
      guides.checked = !guides.checked;
      result.textContent = guides.checked ? 'Guides visible' : 'Guides hidden';
    },
  };
  const menu = createMenuBar(card, {
    ariaLabel: 'Document commands',
    menus: [
      { label: 'Document', ...props, items: [
        { label: 'New draft', action() { result.textContent = 'Draft created'; } },
        { separator: true },
        { label: 'Export', submenu: ['Text', 'Markdown'].map(label => ({
          label, action() { result.textContent = 'Exported as ' + label; },
        })) },
      ] },
      { label: 'View', items: [guides] },
    ],
  });
  card.append(result);
  return menu.dispose;
}
