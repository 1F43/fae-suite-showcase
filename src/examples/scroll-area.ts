/** Mounts a bounded content region to show how the scroll area behaves with overflow. */

import { createScrollArea, type ScrollAreaSettings } from '@fae-suite/ui';
import { form, el } from '../view';

const paragraphs = [
  'A scroll area keeps a long document inside a fixed space. The surrounding controls stay in place while you move through the text.',
  'Use the mouse wheel or a trackpad to read the next paragraph. You can also drag the scrollbar to move directly to another part of the page.',
  'For a narrow reading pane, let each line wrap at the edge. Readers can then follow the article from top to bottom without moving sideways.',
  'When a document has several columns, horizontal scrolling lets you move between them. A trackpad can move sideways with a two-finger gesture.',
  'A wide document can extend past both edges of the viewport. Try scrolling across the page and then down to the final paragraph.',
  'Once you reach the end, scroll back to the first paragraph and change the direction in the example settings.',
];

export function mount(host: HTMLElement, props: Pick<ScrollAreaSettings, 'axis' | 'visibility'> = {}) {
  const card = form(host);
  const slot = el('div', 'scroll-sample');
  const article = el('article', 'scroll-document');
  article.append(el('h2', '', 'Reading a long document'));
  for (const paragraph of paragraphs) article.append(el('p', '', paragraph));
  card.append(slot);
  const scroll = createScrollArea(slot, { content: article, ...props });
  return () => scroll.dispose();
}
