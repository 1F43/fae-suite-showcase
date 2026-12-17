/** Manages visibility and value changes for release preview. */

import { createCheckbox, createComboBox, createIcon } from '@fae-suite/ui';

const environments = [
  { label: 'Preview', value: 'preview' },
  { label: 'Staging', value: 'staging' },
  { label: 'Production', value: 'production' },
];

export function mount(host: HTMLElement) {
  host.innerHTML = `<div class="release-panel">
    <div class="sample-heading"><strong>Release console</strong></div>
    <div class="release-main">
      <div class="release-controls">
        <strong>Environment</strong><div class="release-environment"></div>
        <div class="release-check"></div>
      </div>
      <div class="release-summary" role="status">
        <span class="release-symbol" aria-hidden="true"></span><strong></strong><code></code><p></p>
      </div>
    </div>
  </div>`;
  let environment = environments[0].value;
  let checks = true;

  const title = host.querySelector('.release-summary strong')!;
  const target = host.querySelector('.release-summary code')!;
  const description = host.querySelector('.release-summary p')!;
  const updateSummary = () => {
    title.textContent = environments.find(item => item.value === environment)!.label;
    target.textContent = environment + '.example.test';
    description.textContent = checks ? 'Preflight checks on' : 'Preflight checks skipped';
  };
  const comboSettings = () => ({
    ariaLabel: 'Environment', options: environments, value: environment, triggerWidth: '100%',
    onChange: selectEnvironment,
  });
  const checkboxSettings = () => ({
    label: 'Run preflight checks', checked: checks,
    onChange(value: boolean) { checks = value; checkbox.update(checkboxSettings()); updateSummary(); },
  });
  const combo = createComboBox(host.querySelector('.release-environment')!, comboSettings());
  const checkbox = createCheckbox(host.querySelector('.release-check')!, checkboxSettings());
  const icon = createIcon(host.querySelector('.release-symbol')!, { name: 'PlayIcon' });
  function selectEnvironment(value: string) {
    environment = value;
    combo.update(comboSettings());
    updateSummary();
  }
  updateSummary();

  return () => { icon.dispose(); checkbox.dispose(); combo.dispose(); };
}
