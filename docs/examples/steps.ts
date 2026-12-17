/** Shows steps with click handling in a working example. */

import { createActionButton } from '@fae-suite/ui';

const tasks = ['Write the article', 'Check the links', 'Publish the site'];

export function mount(host: HTMLElement) {
  let current = 0;
  const row = document.createElement('div');
  row.className = 'docs-example-actions';
  const output = document.createElement('output');
  const before = () => ({
    kind: 'standard' as const, content: 'Previous', disabled: current === 0,
    onClick: () => move(-1),
  });
  const after = () => ({
    kind: 'standard' as const, content: 'Next', disabled: current === tasks.length - 1,
    onClick: () => move(1),
  });
  const previous = createActionButton(row, before());
  const next = createActionButton(row, after());
  row.append(output);
  host.append(row);
  function move(delta: number) {
    current += delta;
    previous.update(before());
    next.update(after());
    output.value = (current + 1) + ' of ' + tasks.length + ' · ' + tasks[current];
  }
  move(0);
  return () => { previous.dispose(); next.dispose(); row.remove(); };
}
