/** Shows how to configure filter with ARIA label. */

import { createSearchInput } from '@fae-suite/ui';

const names = ['Design', 'Design archive', 'Research', 'Sales'];
export type Settings = { matchCase: boolean; limit: number };

export function createFilter(host: HTMLElement, initial: Settings) {
  const view = document.createElement('div');
  const field = document.createElement('div');
  const results = document.createElement('output');
  results.setAttribute('aria-live', 'polite');
  view.className = 'filter-preview';
  view.append(field, results);
  host.append(view);
  let settings = initial;
  let query = '';

  function render() {
    const normalize = (s: string) => settings.matchCase ? s : s.toLowerCase();
    const matches = names.filter(name => normalize(name).includes(normalize(query)));
    results.value = matches.slice(0, settings.limit).join(', ') || 'No matches';
  }
  const search = createSearchInput(field, {
    ariaLabel: 'Filter collections', placeholder: 'Search collections', clearable: true,
    onChange(text) { query = text.trim(); render(); },
  });
  render();
  return {
    update(next: Settings) { settings = next; render(); },
    dispose() { search.dispose(); view.remove(); },
  };
}
