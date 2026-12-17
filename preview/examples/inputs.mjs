/** Shows inputs with query change and load more handling in a working example. */

import { control as c, form, field, result } from './shared.mjs';
import { single } from './single.mjs';

export const inputs = {
  colors: single('ColorPicker', `const settings = {
  title: 'Label color', value: 'var(--accent-color)',
  onChange(value: string) { settings.value = value; refresh(); },
};
return () => ({ settings });`),
  'combo-box': {
    nodes: [form('', field('Collection (local search)', c('ComboBox', 'picker')),
      field('Collection (paged search)', c('ComboBox', 'remote')), result())],
    setup: `const groups = ['Foundations', 'Editorial', 'Product', 'Archive'];
const options = Array.from({ length: 25000 }, (_, i) => ({
  value: String(i), label: groups[Math.floor(i / 6250)] + ' / Set ' + (i + 1), group: groups[Math.floor(i / 6250)],
}));
let result = '';
let query = '';
let page = 1;
let matching = options;
let remoteOptions = matching.slice(0, 150);
let loading = false;
let request = 0;
const renderValue = (option: typeof options[number]) => option.label;
const renderOption = (option: typeof options[number], selected: boolean) => {
  const label = document.createElement('span');
  label.textContent = option.label;
  if (selected) label.style.fontWeight = 'var(--font-weight-semibold)';
  return label;
};
function load(next: string, nextPage: number) {
  const id = ++request;
  const changed = query !== next;
  query = next;
  page = nextPage;
  loading = true;
  result = 'Loading collections';
  refresh();
  Promise.resolve().then(() => {
    if (id !== request) return;
    if (changed) matching = options.filter(option => option.label.toLowerCase().includes(query.toLowerCase()));
    remoteOptions = matching.slice(0, page * 150);
    loading = false;
    result = remoteOptions.length + ' of ' + matching.length + ' matches loaded';
    refresh();
  });
}
const loadMore = () => load(query, page + 1);
const picker = {
  options, value: '0', ariaLabel: 'Collection', triggerWidth: '100%', renderOption, renderValue,
  onChange(value: string) { picker.value = value; result = ''; refresh(); },
};
let remoteValue = '';
return () => {
  return { picker: { ...picker, ...readProps() }, result, remote: {
    ...picker, ...readProps(), options: remoteOptions, value: remoteValue, ariaLabel: 'Paged collection',
    query, loading, filter: false as const, onQueryChange: (value: string) => load(value, 1),
    onLoadMore: remoteOptions.length < matching.length ? loadMore : undefined,
    onOpenChange: undefined,
    onChange(value: string) { remoteValue = value; result = ''; refresh(); },
  } };
};`,
  },
  search: single('SearchInput', `const titles = ['Spring launch brief', 'Editorial style guide', 'Workspace research notes'];
const settings = {
  type: 'search' as const, ariaLabel: 'Search documents', placeholder: 'Search documents…', value: '',
  onChange(value: string) { settings.value = value; refresh(); },
};
return () => {
  const query = settings.value.trim().toLowerCase();
  const matches = titles.filter(title => title.toLowerCase().includes(query));
  return { settings, result: query ? matches.join(' · ') || 'No matches' : '' };
};`, { wide: true, output: true }),
};
