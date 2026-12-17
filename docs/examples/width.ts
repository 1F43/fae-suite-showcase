/** Shows width with change and click handling in a working example. */

import { createActionButton, createSlider } from '@fae-suite/ui';
import { createDocsCodeBlock } from '@fae-suite/docs/example';

export function mount(host: HTMLElement) {
  const row = document.createElement('div');
  row.className = 'docs-example-actions';
  const slot = document.createElement('div');
  slot.className = 'docs-width-slider';
  const value = document.createElement('output');
  row.append(slot, value);
  host.append(row);

  const key = '--docs-article-width';
  const style = host.closest('main')!.style;
  const initial = style.getPropertyValue(key);
  const settings = (width: number) => ({
    label: 'Article width in rem', min: 28, max: 72, step: 1, value: width, onChange: apply,
  });
  const slider = createSlider(slot, settings(72));
  const reset = createActionButton(row, { kind: 'standard', content: 'Reset', onClick: () => apply(72) });
  const code = createDocsCodeBlock(host, { language: 'css', code: '' });
  function apply(width: number) {
    slider.update(settings(width));
    const size = width + 'rem';
    value.value = size;
    style.setProperty(key, size);
    code.update({ language: 'css', code: ':root {\n  --docs-article-width: ' + size + ';\n}' });
  }
  apply(72);
  return () => {
    style.setProperty(key, initial);
    slider.dispose();
    reset.dispose();
    code.dispose();
    row.remove();
  };
}
