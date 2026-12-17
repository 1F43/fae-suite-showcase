/** Shows how to configure multi toggle with ARIA label. */

import { createMultiToggle, type MultiToggleSettings } from '@fae-suite/ui';
import { el, form } from '../view';

export function mount(host: HTMLElement, { color, keyboardNavigation }: Pick<MultiToggleSettings, 'color' | 'keyboardNavigation'> = {}) {
  const card = form(host);
  const options = [
    { label: 'Notes', value: 'notes' },
    { label: 'Guides', value: 'guides' },
    { label: 'Comments', value: 'comments' },
  ];
  const shared = mountGroup('Shared color', options, ['notes', 'guides'], color || undefined);
  const perOption = mountGroup('Per-option colors', [
    options[0],
    { ...options[1], color: 'var(--preview-forest)' },
    { ...options[2], color: 'var(--preview-slate)' },
  ], ['notes', 'guides', 'comments'], 'var(--preview-plum)');

  function mountGroup(label: string, choices: MultiToggleSettings['options'], value: string[], color?: string) {
    const field = el('div', 'field');
    const control = el('div', 'field-control');
    field.append(el('span', 'field-label', label), control);
    card.append(field);
    const settings: MultiToggleSettings = {
      ariaLabel: label, options: choices, value, color, keyboardNavigation,
      onChange(next) {
        settings.value = next;
        toggle.update(settings);
      },
    };
    const toggle = createMultiToggle(control, settings);
    return toggle.dispose;
  }
  return () => { shared(); perOption(); };
}
