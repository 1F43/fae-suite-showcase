/** Defines before, after, and before label for comparison. */

import {
  createImageComparison, createCheckbox, createComboBox, createNumberInput, createActionButton,
  type ImageComparisonSettings,
} from '@fae-suite/ui';

export function mount(host: HTMLElement, original: string, poster: string) {
  host.innerHTML = `<div class="comparison-photo"></div>
    <div class="comparison-tools">
      <div data-direction></div><div data-split></div><div data-labels></div><div data-reset></div>
    </div>`;
  const slot = (name: string) => host.querySelector<HTMLElement>('[data-' + name + ']')!;
  let split = 45;
  let orientation: 'horizontal' | 'vertical' = 'horizontal';
  let labels = true;
  const settings = (): ImageComparisonSettings => ({
    before: { src: original, alt: 'Original photograph' },
    after: { src: poster, alt: 'Travel poster' },
    beforeLabel: labels && 'Original', afterLabel: labels && 'Poster',
    ariaLabel: 'Compare original and poster', aspectRatio: '3 / 2', value: split, orientation,
    onChange: move,
  });
  const comparison = createImageComparison(host.querySelector('.comparison-photo')!, settings());
  function move(value: number) {
    if (!Number.isFinite(value) || value < 0 || value > 100) return;
    split = Math.round(value);
    comparison.update(settings());
    number.update(field());
  }
  const field = () => ({ ariaLabel: 'Divider position', min: 0, max: 100, unit: '%', value: split, onChange: move });
  const number = createNumberInput(slot('split'), field());
  const directions = () => ({
    ariaLabel: 'Direction', value: orientation, triggerWidth: '100%',
    options: [{ value: 'horizontal', label: 'Horizontal' }, { value: 'vertical', label: 'Vertical' }],
    onChange(value: string) {
      orientation = value === 'vertical' ? 'vertical' : 'horizontal';
      combo.update(directions());
      comparison.update(settings());
    },
  });
  const combo = createComboBox(slot('direction'), directions());
  const checkbox = () => ({
    label: 'Labels', checked: labels,
    onChange(value: boolean) {
      labels = value;
      check.update(checkbox());
      comparison.update(settings());
    },
  });
  const check = createCheckbox(slot('labels'), checkbox());
  const reset = createActionButton(slot('reset'), {
    kind: 'standard', content: 'Reset split', onClick() {
      labels = true;
      orientation = 'horizontal';
      check.update(checkbox());
      combo.update(directions());
      move(45);
    },
  });
  return () => { for (const view of [reset, check, combo, number, comparison]) view.dispose(); };
}
