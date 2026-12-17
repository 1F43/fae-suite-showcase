/** Mounts controls for previewing theme accents, palette changes, and component density. */

import { createComboBox } from '@fae-suite/ui/combo-box';
import { createHintMessage } from '@fae-suite/ui/hint-message';
import { createNumberInput } from '@fae-suite/ui/number-input';
import { createProgressBar } from '@fae-suite/ui/progress-bar';
import { createToggleSwitch } from '@fae-suite/ui/toggle-switch';
import { createDocsCodeBlock } from '@fae-suite/docs/example';
import './themeWorkbench.css';
import { el } from './view';

export function mountThemeWorkbench(host: HTMLElement) {
  const accents = [
    { value: 'violet', label: 'Violet', color: getComputedStyle(host).getPropertyValue('--accent-color').trim() },
    { value: 'teal', label: 'Teal', color: 'var(--success-color)' },
    { value: 'amber', label: 'Amber', color: 'var(--warning-color)' },
  ] as const;
  const panel = el('div', 'theme-workbench');
  const settings = el('div', 'theme-workbench-settings');
  const paletteHost = el('div');
  const densityHost = el('div');
  const paletteField = el('div', 'theme-workbench-field');
  const densityField = el('div', 'theme-workbench-field');
  paletteField.append(el('span', '', 'Accent'), paletteHost);
  densityField.append(el('span', '', 'Compact components'), densityHost);
  settings.append(paletteField, densityField);

  const sample = el('section', 'theme-workbench-sample export-settings');
  const scaleHost = el('div');
  const hintHost = el('div');
  const meterHost = el('div');
  const scaleField = el('div', 'theme-workbench-field');
  scaleField.append(el('span', '', 'Columns'), scaleHost);
  sample.append(el('h3', '', 'Export settings'), scaleField, meterHost, hintHost);

  const codeHost = el('div');
  const title = 'scoped theme';
  const code = createDocsCodeBlock(codeHost, { title });
  panel.append(settings, sample, codeHost);
  host.append(panel);

  let accent = accents[0] as typeof accents[number];
  let compact = false;
  let columns = 4;
  const palette = createComboBox(paletteHost, paletteSettings());
  const density = createToggleSwitch(densityHost, densitySettings());
  const scale = createNumberInput(scaleHost, scaleSettings());
  const hint = createHintMessage(hintHost, hintSettings());
  const meter = createProgressBar(meterHost, meterSettings());

  function paletteSettings() {
    return {
      ariaLabel: 'Workbench accent', options: accents.map(({ value, label }) => ({ value, label })),
      value: accent.value,
      onChange(value: string) {
        accent = accents.find(option => option.value === value) ?? accents[0];
        palette.update(paletteSettings());
        theme();
      },
    };
  }
  function densitySettings() {
    return {
      label: 'Compact components', checked: compact,
      onChange(value: boolean) {
        compact = value;
        density.update(densitySettings());
        theme();
      },
    };
  }
  function scaleSettings() {
    return {
      ariaLabel: 'Export columns', value: columns, min: 1, max: 12,
      onChange(value: number) {
        columns = value;
        scale.update(scaleSettings());
        hint.update(hintSettings());
        meter.update(meterSettings());
      },
    };
  }
  function meterSettings() {
    return { label: 'Columns used', max: 12, value: columns, valueText: columns + ' out of 12 columns' };
  }
  function hintSettings() {
    return columns > 8
      ? { tone: 'warning' as const, content: 'Exports over eight columns need a landscape page.' }
      : { tone: 'info' as const, content: 'These settings apply to the current export.' };
  }
  function theme() {
    const keys = {
      '--accent-color': accent.color,
      '--selection-highlight-bg': 'color-mix(in srgb, var(--accent-color) 24%, transparent)',
      '--ui-control-height': compact ? 'var(--ui-control-height-compact)' : 'var(--control-height)',
    };
    for (const [key, value] of Object.entries(keys)) sample.style.setProperty(key, value);
    code.update({ title, language: 'css', code: '.export-settings {\n' + Object.entries(keys).map(([key, value]) => `  ${key}: ${value};`).join('\n') + '\n}' });
  }
  theme();
  return () => {
    palette.dispose();
    density.dispose();
    scale.dispose();
    hint.dispose();
    meter.dispose();
    code.dispose();
    panel.remove();
  };
}
