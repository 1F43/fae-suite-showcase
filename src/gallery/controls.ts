/** Manages value changes for controls. */

import { createColorPicker, createCopyableLabel } from '@fae-suite/ui';

export function palette(host: HTMLElement) {
  host.innerHTML = '<div class="widget"><strong>Color picker</strong><div class="palette-samples"></div><div class="palette-tools"><div data-color></div><div data-copy></div></div></div>';
  let value = '#7863db';
  const samples = ['Base', 'Tint', 'Shade'].map(label => {
    const sample = host.querySelector('.palette-samples')!.appendChild(document.createElement('div'));
    sample.append(document.createElement('span'), label);
    return sample.firstElementChild as HTMLElement;
  });
  const settings = () => ({ title: 'Choose a base color', value, onChange(next: string) {
    value = next;
    picker.update(settings());
    paint();
  } });
  const picker = createColorPicker(host.querySelector('[data-color]')!, settings());
  const copy = createCopyableLabel(host.querySelector('[data-copy]')!, { value });
  function paint() {
    samples[0].style.backgroundColor = value;
    samples[1].style.backgroundColor = 'color-mix(in srgb, ' + value + ' 65%, white)';
    samples[2].style.backgroundColor = 'color-mix(in srgb, ' + value + ' 65%, black)';
    copy.update({ value });
  }
  paint();
  return () => { picker.dispose(); copy.dispose(); };
}
