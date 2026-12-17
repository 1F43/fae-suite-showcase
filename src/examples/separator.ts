/** Creates and updates a separator using the requested orientation and visual settings. */

import { createSeparator, type SeparatorSettings } from '@fae-suite/ui';
import { el, form } from '../view';

export function mount(host: HTMLElement, props: Pick<SeparatorSettings, 'orientation' | 'decorative'> = {}) {
  const card = form(host);
  const row = el('div', 'separator-example');
  row.append('Draft');
  const vertical = createSeparator(row, { orientation: 'vertical', decorative: true });
  row.append('Edited today');
  card.append(row);
  const horizontal = createSeparator(card, props);
  card.append(el('div', '', 'Shared with the project team'));
  return () => {
    vertical.dispose();
    horizontal.dispose();
  };
}
