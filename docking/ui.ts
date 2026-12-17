/** Shares theming and control builders between standalone docking examples. */

import { createActionButton, createComboBox, type ActionButtonSettings, type ComboBoxSettings } from '@fae-suite/ui/dom';

export function setDemoTheme(root: HTMLElement, theme: 'default' | 'light') {
  root.dataset.theme = theme;
  root.classList.toggle('light-theme', theme === 'light');
}

export function prepareExample(page: string) {
  const params = new URLSearchParams(location.search);
  if (!params.has('embed')) {
    location.replace('./docking/' + page);
    return false;
  }
  document.body.classList.add('catalog-embed');
  setDemoTheme(document.documentElement, params.get('theme') === 'light' ? 'light' : 'default');
  return true;
}

export function demoButton(host: HTMLElement, initial: ActionButtonSettings, kind: 'toolbar' | 'toggle' = 'toolbar') {
  let settings = { ...initial, kind };
  const button = createActionButton(host, settings);
  return {
    element: host.lastElementChild as HTMLButtonElement,
    update(change: Partial<ActionButtonSettings>) {
      settings = { ...settings, ...change };
      button.update(settings);
    },
    dispose: button.dispose,
  };
}

export function demoCombo(host: HTMLElement, initial: ComboBoxSettings) {
  const settings = { ...initial, showSearch: initial.showSearch ?? false, onChange };
  const combo = createComboBox(host, settings);
  function select(value: string) {
    settings.value = value;
    combo.update(settings);
  }
  function onChange(value: string) {
    select(value);
    initial.onChange(value);
  }
  return { select, dispose: combo.dispose };
}
