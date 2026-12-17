/** Shows collapse configured with ID, open, and content. */

import { createCollapse, createTextField, type CollapseSettings } from '@fae-suite/ui';
import { form, el, button } from '../view';

export function mount(host: HTMLElement, props: Pick<CollapseSettings, 'animate' | 'keepMounted'> = {}) {
  const preview = form(host);
  const toolbar = el('div', 'toolbar');
  const details = el('div', 'export-details');
  const file = {
    label: 'File name', value: 'design-library.csv',
    onChange(value: string) { file.value = value; editor.update(file); },
  };
  const editor = createTextField(details, file);
  const settings: CollapseSettings = { id: 'export-details', open: true, content: details, ...props };
  const toggle = button('Export details', () => {
    settings.open = !settings.open;
    toggle.setAttribute('aria-expanded', String(settings.open));
    collapse.update(settings);
  });
  toggle.setAttribute('aria-controls', settings.id!);
  toggle.setAttribute('aria-expanded', String(settings.open));
  toolbar.append(toggle);
  preview.append(toolbar);
  const collapse = createCollapse(preview, settings);
  return () => { editor.dispose(); collapse.dispose(); };
}
