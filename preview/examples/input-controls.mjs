/** Shows input controls with change handling in a working example. */

import { single, value, choiceModel } from './single.mjs';
import { modeNames } from '../options.mjs';

const options = names => JSON.stringify(names.map(value => ({ value, label: value })));

function contact(component, validator, caption, placeholder) {
  return single(component, `let result = '';
const settings = {
  value: '', ariaLabel: ${JSON.stringify(caption)}, placeholder: ${JSON.stringify(placeholder)}, required: true,
  onChange(value: string) {
    settings.value = value;
    result = !value ? '' : ${validator}(value) ? 'Valid ${caption.toLowerCase()}' : 'Enter a complete ${caption.toLowerCase()}';
    refresh();
  },
};
return () => ({ settings, result });`, {
    imports: `import { ${validator} } from '@fae-suite/ui';`, wide: true, output: true,
  });
}

export const inputControls = {
  'number-input': single('NumberInput', `const values = { decimal: 4, currency: 4, percent: 0.04 };
return () => {
  const { 'formatOptions.style': style, 'formatOptions.maximumFractionDigits': maximumFractionDigits, ...props } = readProps();
  const fraction = style === 'percent' ? .01 : 1;
  return { settings: {
    ...props, min: props.min * fraction, max: props.max * fraction, step: props.step * fraction,
    value: values[style], ariaLabel: 'Export value',
    formatOptions: { style, currency: 'USD', maximumFractionDigits },
    onChange(next: number) { values[style] = next; refresh(); },
  } };
};`, { wide: true }),
  switch: single('ToggleSwitch', `const settings = {
  label: 'Snap to grid', name: 'snapToGrid', value: 'Enabled', checked: true,
  onChange(checked: boolean) { settings.checked = checked; refresh(); },
};
return () => ({ settings });`),
  checkbox: single('Checkbox', `let checked = false;
function change(value: boolean) { checked = value; refresh(); }
return () => {
  return {
    settings: { ...readProps(), label: 'Include guides in exports', checked, onChange: change },
  };
};`),
  'temporal-picker': single('TemporalPicker', `const samples = {
  date: ['2026-12-08', '2026-12-15'],
  time: ['09:30', '17:45'],
  datetime: ['2026-12-08T09:30', '2026-12-15T17:45'],
};
const values = new Map<string, TemporalPickerSettings['value']>();
let result = '';
const disableDate = (date: string) => [0, 6].includes(new Date(date + 'T12:00:00').getDay());
const disableTime = (time: string) => time >= '12:00' && time < '13:00';
return () => {
  const { kind, mode, firstDayOfWeek, ...behavior } = readProps();
  const key = kind + ':' + mode;
  const [start, end] = samples[kind];
  const initial = mode === 'range' ? { start, end } : mode === 'multiple' ? [start, end] : start;
  const value = values.get(key) ?? initial;
  const settings: TemporalPickerSettings = {
    ...behavior, kind, mode, value, firstDayOfWeek: firstDayOfWeek ?? undefined, ariaLabel: 'Release schedule',
    shouldDisableDate: disableDate, shouldDisableTime: disableTime,
    onChange(next) { values.set(key, next); result = ''; refresh(); },
    onInvalidValue(value, reason) { result = 'Unavailable ' + reason + ': ' + value; refresh(); },
  };
  return { settings, result };
};`, { imports: "import type { TemporalPickerSettings } from '@fae-suite/ui';", wide: true, output: true }),
  'mode-selector': single('ModeToggle', choiceModel(modeNames, 'Workspace mode'), { previewClass: 'compact-preview mode-preview' }),
  'filter-chips': single('FilterSelector', choiceModel(['All', 'Assigned', 'Archived'], 'Collection filter')),
  'choice-toggle': single('ChoiceToggle', value("'List'",
    "ariaLabel: 'Layout', options: [{ value: 'List', label: 'List' }, { value: 'Cards', label: 'Cards' }] as const, ")),
  'email-input': contact('EmailInput', 'isValidEmail', 'Email', 'name@example.com'),
  'phone-input': contact('PhoneInput', 'isValidPhone', 'Phone number', '+1 555 010 1234'),
  'country-selector': single('CountrySelector', `let value = 'US';
return () => {
  return { settings: {
    ...readProps(), value, valueFormat: 'code' as const, ariaLabel: 'Country',
    onChange(next: string) { value = next; refresh(); },
  } };
};
`, { wide: true }),
  'drop-zone': single('DropZone', `let result = '';
return () => ({
  result,
  settings: {
    ariaLabel: 'Upload files',
    ...readProps(),
    onReject(rejections: readonly FileInputRejection[]) {
      result = rejections.map(({ file, reason }) => file.name + ' rejected (' + reason + ')').join(', ');
      refresh();
    },
    onFilesChange(files: readonly File[]) {
      result = 'Added ' + files.map(file => file.name).join(', ');
      refresh();
    },
  },
});`, { imports: "import type { FileInputRejection } from '@fae-suite/ui';", wide: true, output: true }),
  'file-picker': single('FileInput', `const selected = new Map<string, string>();
let result = '';
let rejected = false;
return () => {
  const { selectionMode, accept, ...props } = readProps();
  const directory = selectionMode === 'directory';
  return { result, settings: {
    ...props, selectionMode, accept: !directory ? accept : undefined,
    ariaLabel: directory ? 'Choose a folder' : 'Choose files',
    fileName: selected.get(selectionMode),
    emptyLabel: directory || !props.dropEnabled ? undefined : 'Drop files here or browse',
    onDragActiveChange(active: boolean) { if (active) { result = 'Release to add files'; refresh(); } },
    onReject(files: readonly FileInputRejection[]) {
      rejected = true;
      queueMicrotask(() => { rejected = false; });
      result = files.map(({ file, reason }) => file.name + ' rejected (' + reason + ')').join(', ');
      refresh();
    },
    onFilesChange(files: readonly File[]) {
      const name = directory ? files[0].webkitRelativePath.split('/')[0] || files[0].name : files[0].name;
      selected.set(selectionMode, files.length > 1 ? name + ' · ' + files.length + ' files' : name);
      if (!rejected) result = '';
      refresh();
    },
  } };
};`, { imports: "import type { FileInputRejection } from '@fae-suite/ui';", wide: true, output: true }),
  'copyable-label': single('CopyableLabel', `return () => ({
  settings: { value: 'DOC-4821', ariaLabel: 'Copy document ID' },
});`),
  'text-field': single('TextField', value("'Foundations'", "label: 'Collection name', required: true, "), { wide: true }),
  'text-area': single('TextArea', value("''", "label: 'Notes', placeholder: 'Add release notes…', "), { wide: true }),
  'multi-select': single('MultiSelect', `const options = ${options(['Design', 'Product', 'Research', 'Support', 'Editorial', 'Accessibility', 'Platform'])};
let value = ['Design'];
return () => {
  return { settings: {
    ...readProps(), label: 'Choose teams', options, value,
    onChange(next: string[]) { value = next; refresh(); },
  } };
};`, { wide: true }),
  'tag-input': single('TagInput', value("['Draft']", "label: 'Add a tag', placeholder: 'Add a tag…', ", 'string[]'), { wide: true }),
  slider: single('Slider', value('70', "label: 'Opacity', min: 0, max: 100, ", 'number'), { wide: true }),
  'range-slider': single('RangeSlider', value('[20, 75] as [number, number]', "label: 'Size (KB)', ", '[number, number]'), { wide: true }),
  'radio-group': single('RadioGroup', `const settings = {
  label: 'Density', name: 'density', required: true, value: 'Standard',
  options: ${options(['Compact', 'Standard', 'Comfortable'])},
  onChange(value: string) { settings.value = value; refresh(); },
};
return () => ({ settings });`),
};
