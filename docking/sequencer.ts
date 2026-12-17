/** Starts the sequencer example and connects its controls to the docking workspace. */

import { attachScrollArea, createCheckbox, createTextField } from '@fae-suite/ui/dom';
import '@fae-suite/docking/browser.css';
import './playground.css';
import './sequencer.css';

const matrix = document.querySelector<HTMLElement>('.matrix')!;
for (let step = 1; step <= 16; step++) {
  const options = {
    label: String(step).padStart(2, '0'), ariaLabel: 'Step ' + step,
    checked: [1, 4, 5, 8, 11, 13, 15].includes(step),
    onChange(checked: boolean) { checkbox.update({ ...options, checked }); },
  };
  const checkbox = createCheckbox(matrix, options);
}
const pattern = { label: 'Pattern name', value: 'Syncopated sweep', onChange(value: string) { nameField.update({ ...pattern, value }); } };
const nameField = createTextField(document.getElementById('pattern-name')!, pattern);
attachScrollArea(document.body, document.querySelector('main')!);
