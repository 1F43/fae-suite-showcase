/** Shows how to configure button group with first and at start. */

import { createButtonGroup, type ButtonGroupSettings } from '@fae-suite/ui';
import { el, button } from '../view';

function createPager(refresh: () => void) {
  const last = 5;
  let page = 2;
  function go(next: number) {
    page = Math.min(last, Math.max(1, next));
    refresh();
  }
  return () => ({
    first: () => go(1), previous: () => go(page - 1), next: () => go(page + 1),
    atStart: page === 1, atEnd: page === last, result: 'Page ' + page + ' of ' + last,
  });
}

export function mount(host: HTMLElement, props: Omit<ButtonGroupSettings, 'label' | 'content'> = {}) {
  const preview = el('div', 'button-preview page-controls');
  const buttons = el('div');
  const status = el('output', 'value');
  const read = createPager(render);
  const first = button('First', () => read().first());
  const previous = button('Previous', () => read().previous());
  const next = button('Next', () => read().next());
  buttons.append(first, previous, next);
  const group = createButtonGroup(preview, { label: 'Pages', content: buttons, ...props });
  preview.append(status);
  host.append(preview);
  function render() {
    const state = read();
    first.disabled = previous.disabled = state.atStart;
    next.disabled = state.atEnd;
    status.value = state.result;
  }
  render();
  return () => { group.dispose(); preview.remove(); };
}
