/** Shows how a constrained strip exposes content that extends beyond its viewport. */

import { createHorizontalOverflowScroller, type HorizontalOverflowSettings } from '@fae-suite/ui';
import { form, el } from '../view';

const names = ['Foundations', 'Components', 'Patterns', 'Prototypes', 'Releases', 'Archives',
  'Typography', 'Icons', 'Illustrations', 'Motion', 'Templates', 'Research'];

export function mount(host: HTMLElement, props: Pick<HorizontalOverflowSettings, 'scrollStep' | 'scrollBehavior'> = {}) {
  const card = form(host),
    slot = el('div', 'overflow-demo'),
    row = el('div', 'overflow-samples');
  for (const name of names)
    row.append(el('span', 'overflow-item', name));
  card.append(slot);
  const scroll = createHorizontalOverflowScroller(slot, { content: row, ...props });
  return () => scroll.dispose();
}
