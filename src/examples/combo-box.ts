/** Shows combo box with load more handling in a working example. */

import { createComboBox, type ComboBoxSettings } from '@fae-suite/ui';
import { field, form, el } from '../view';

export function mount(host: HTMLElement, props: Pick<ComboBoxSettings, 'showSearch' | 'showBackdrop' | 'closeOnSelect'
  | 'disabled' | 'variant' | 'showTooltips' | 'triggerGap'> = {}) {
  const card = form(host);
  const slot = field(card, 'Collection (local search)'),
    remoteSlot = field(card, 'Collection (paged search)'),
    output = el('output', 'value');
  const groups = ['Foundations', 'Editorial', 'Product', 'Archive'];
  const options = Array.from({ length: 25000 }, (_, i) => ({
    value: String(i),
    label: groups[Math.floor(i / 6250)] + ' / Set ' + (i + 1),
    group: groups[Math.floor(i / 6250)],
  }));
  const renderOption: NonNullable<ComboBoxSettings['renderOption']> = (option, selected) => {
    const label = host.ownerDocument.createElement('span');
    label.textContent = option.label;
    if (selected) label.style.fontWeight = 'var(--font-weight-semibold)';
    return label;
  };
  const settings: ComboBoxSettings = {
    options,
    value: '0',
    ariaLabel: 'Collection',
    showSearch: 'auto',
    triggerWidth: '100%',
    ...props,
    renderOption,
    renderValue: option => option.label,
    onChange(value: string) {
      settings.value = value;
      picker.update(settings);
      output.textContent = '';
    },
  };
  const picker = createComboBox(slot, settings);
  let query = '';
  let matching = options;
  let page = 1;
  let generation = 0;
  const remoteSettings: ComboBoxSettings = {
    ...settings, filter: false, options: options.slice(0, 150), value: '', query, ariaLabel: 'Paged collection',
    onQueryChange(value) { load(value, 1); },
    onLoadMore: more,
    onChange(value) {
      remoteSettings.value = value;
      remote.update(remoteSettings);
      output.textContent = '';
    },
  };
  function more() { load(query, page + 1); }
  function load(value: string, nextPage: number) {
    const version = ++generation;
    const changed = query !== value;
    query = remoteSettings.query = value;
    page = nextPage;
    remoteSettings.loading = true;
    remote.update(remoteSettings);
    queueMicrotask(() => {
      if (version !== generation) return;
      if (changed) matching = options.filter(option => option.label.toLowerCase().includes(query.toLowerCase()));
      remoteSettings.loading = false;
      remoteSettings.options = matching.slice(0, page * 150);
      remoteSettings.onLoadMore = remoteSettings.options.length < matching.length ? more : undefined;
      remote.update(remoteSettings);
      output.textContent = remoteSettings.options.length + ' of ' + matching.length + ' matches loaded';
    });
  }
  const remote = createComboBox(remoteSlot, remoteSettings);
  card.append(output);
  return () => { generation++; picker.dispose(); remote.dispose(); };
}
