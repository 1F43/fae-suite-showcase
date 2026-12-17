/** Shows card with activate handling in a working example. */

import { createCard, type CardSettings } from '@fae-suite/ui';
import { form, el } from '../view';

export function mount(host: HTMLElement, { interactive = true, ...appearance }: Pick<CardSettings, 'interactive' | 'selected' | 'elevation' | 'disabled'> = {}) {
  const preview = form(host);
  const result = el('output', 'value');
  const content = el('div', 'review-card-content');
  content.append(el('h2', '', 'Design review'), el('p', '', '8 documents ready for review'));
  const card = createCard(preview, {
    ...appearance, content, label: 'Open design review',
    onActivate: interactive ? () => { result.textContent = 'Opened design review'; } : undefined,
  });
  preview.append(result);
  return card.dispose;
}
