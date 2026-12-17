/** Provides numeric and disabled for component examples. */

import { createCheckbox, createComboBox, createMeter, createNumberInput, createOneTimePassword,
  createProgressBar, createTabSelector, createTagInput, createTextField,
  createToggleSwitch } from '@fae-suite/ui';
import type { PropertyGridItem } from '@fae-suite/grid';

type Values = Record<string, string | number | boolean>;
type Change = (values: Values) => void;
type Mount = (host: HTMLElement, change: Change) => { refresh(): void; dispose(): void };

export interface Example {
  name: string;
  group: string;
  values: Values;
  initial: Values;
  edits: number;
  lastEdit?: string;
  schema: PropertyGridItem[];
  mount: Mount;
  set(values: Values): void;
}

function example<T extends Values, S>(name: string, group: string, values: T, schema: PropertyGridItem[],
  factory: (host: HTMLElement, settings: S) => { update(settings: S): void; dispose(): void },
  settings: (value: T, change: Change) => S, normalize?: (value: T, patch: Values) => void): Example {
  return { name, group, values, schema, initial: { ...values }, edits: 0,
    set(patch) { Object.assign(values, patch); normalize?.(values, patch); },
    mount(host, change) {
      const control = factory(host, settings(values, change));
      return { refresh: () => control.update(settings(values, change)), dispose: control.dispose };
    },
  };
}

const numeric = (id: string, label: string, min: number, max: number, category = 'Bounds'): PropertyGridItem =>
  ({ id, label, min, max, category, editor: 'number', step: 1 });
const flag = (id: string, label: string): PropertyGridItem => ({ id, label, category: 'Behavior', editor: 'boolean' });
const text = (id: string, label: string): PropertyGridItem => ({ id, label, category: 'Content', editor: 'text' });
const options = (labels: string[]) => labels.map(label => ({ label, value: label }));
const pick = (id: string, label: string, labels: string[]): PropertyGridItem =>
  ({ id, label, category: 'Content', editor: 'select', options: options(labels) });
const disabled = flag('disabled', 'Disabled');
const readOnly = flag('readOnly', 'Read only');
const required = flag('required', 'Required');
const label = text('label', 'Label');
const value = text('value', 'Value');
const amount = numeric('value', 'Value', 0, 100, 'Content');
const min = numeric('min', 'Minimum', 0, 99);
const max = numeric('max', 'Maximum', 1, 100);
const step = numeric('step', 'Step', 1, 20);
const tone = pick('tone', 'Tone', ['accent', 'success', 'warning', 'error']);
const animate = flag('animate', 'Animate');
const limits = { min: 0, max: 100, step: 1 };
const checkBounds = (v: typeof limits, patch: Values) => {
  if (patch.max !== undefined) v.min = Math.min(v.min, v.max - 1);
  v.max = Math.max(v.max, v.min + 1);
  v.step = Math.min(v.step, v.max - v.min);
};
const boundValue = (v: typeof limits & { value: number }, patch: Values) => {
  checkBounds(v, patch);
  v.value = Math.max(v.min, Math.min(v.value, v.max));
};
const modes = ['Day', 'Week', 'Month'];
const choices = ['TypeScript', 'React', 'Vue', 'Angular', 'Web Components'];

export function componentExamples(): Example[] {
  return [
    example('Tag input', 'Inputs', { label: 'Tags', value: 'UI, Grid', placeholder: 'Add a tag…', maxSelected: 4,
      readOnly: false, disabled: false, addOnBlur: true, addOnPaste: true },
      [label, text('value', 'Tags'), text('placeholder', 'Placeholder'), numeric('maxSelected', 'Limit', 1, 8),
        flag('addOnBlur', 'Add on blur'), flag('addOnPaste', 'Split paste'), readOnly, disabled], createTagInput,
      ({ value, ...rest }, edit) => ({ ...rest, fill: true, value: value.split(',').map(s => s.trim()).filter(Boolean).slice(0, rest.maxSelected),
        onChange: (tags: string[]) => edit({ value: tags.join(', ') }) })),
    example('Number input', 'Adjust', { ...limits, value: 16, unit: 'px', disabled: false, readOnly: false, required: false,
      ariaLabel: 'Size', name: 'size', placeholder: 'Enter a size', inputMode: 'numeric' as const, variant: 'default' as const },
      [amount, text('unit', 'Unit'), min, max, step, text('name', 'Field name'), text('placeholder', 'Placeholder'),
        text('ariaLabel', 'Accessible name'), pick('inputMode', 'Keyboard', ['numeric', 'decimal']),
        pick('variant', 'Variant', ['default', 'inline']), readOnly, required, disabled], createNumberInput,
      (v, edit) => ({ ...v, onChange: (value: number) => { if (Number.isFinite(value)) edit({ value }); } }), boundValue),
    example('Meter', 'Feedback', { label: 'Capacity', value: 68, max: 100, tone: 'success' as const, showValue: true, compact: false, animate: true,
      live: true, rate: 8 },
      [label, amount, tone, max, flag('compact', 'Compact'), flag('showValue', 'Show value'), animate,
        flag('live', 'Live updates'), numeric('rate', 'Change per second', 1, 30, 'Live data')], createMeter, ({ live, rate, ...v }) => v,
      v => { v.value = Math.min(v.max, v.value); }),
    example('Combo box', 'Selection', { value: 'TypeScript', showSearch: true, closeOnSelect: true, disabled: false },
      [pick('value', 'Selection', choices), flag('showSearch', 'Search'), flag('closeOnSelect', 'Auto close'), disabled], createComboBox,
      (v, edit) => ({ ...v, ariaLabel: 'Framework', options: options(choices), onChange: (value: string) => edit({ value }) })),
    example('Code input', 'Inputs', { value: '246', label: 'Sample code', length: 4, alphanumeric: false, disabled: false, required: false, name: 'verificationCode' },
      [label, value, text('name', 'Field name'), numeric('length', 'Length', 3, 6),
        flag('alphanumeric', 'Allow letters'), required, disabled], createOneTimePassword,
      (v, edit) => ({ ...v, onChange: (value: string) => edit({ value }) }),
      v => { v.value = v.value.replace(v.alphanumeric ? /[^a-z0-9]/gi : /\D/g, '').slice(0, v.length); }),
    example('Tab selector', 'Selection', { value: 'Week', keyboardActivation: 'automatic' as const, disabled: false,
      shouldFocusWrap: true, orientation: 'horizontal' as const },
      [pick('value', 'Selected', modes), pick('orientation', 'Orientation', ['horizontal', 'vertical']),
        pick('keyboardActivation', 'Activation', ['automatic', 'manual']), flag('shouldFocusWrap', 'Wrap focus'), disabled], createTabSelector,
      (v, edit) => ({ ...v, options: options(modes), ariaLabel: 'Period', onChange: (value: string) => edit({ value }) })),
    example('Checkbox', 'Selection', { label: 'Show labels', checked: true, indeterminate: false, readOnly: false, required: false, disabled: false },
      [label, flag('checked', 'Checked'), flag('indeterminate', 'Mixed'), readOnly, required, disabled], createCheckbox,
      (v, edit) => ({ ...v, onChange: (checked: boolean) => edit({ checked, indeterminate: false }) })),
    example('Progress bar', 'Feedback', { label: 'Progress', value: 62, max: 100, tone: 'warning' as const,
      effect: 'stripes' as const, animate: true, live: true, rate: 13 },
      [label, amount, tone, pick('effect', 'Effect', ['plain', 'stripes', 'shimmer']), max, animate,
        flag('live', 'Live updates'), numeric('rate', 'Change per second', 1, 30, 'Live data')], createProgressBar,
      ({ live, rate, ...v }) => v, v => { v.value = Math.min(v.max, v.value); }),
    example('Text field', 'Inputs', { label: 'Title', value: 'New component', placeholder: 'Enter a title', disabled: false, readOnly: false, required: false },
      [label, value, text('placeholder', 'Placeholder'), readOnly, required, disabled], createTextField,
      (v, edit) => ({ ...v, onChange: (value: string) => edit({ value }) })),
    example('Toggle switch', 'Selection', { label: 'Enabled', checked: true, disabled: false },
      [label, flag('checked', 'Checked'), disabled], createToggleSwitch,
      (v, edit) => ({ ...v, onChange: (checked: boolean) => edit({ checked }) })),
  ];
}
