/** Defines ARIA label, kind, and tone for release. */

import { createActionButton, createDatePicker, createTagInput, createToast, createCheckbox,
  type DateOrTimeSettings, type TemporalRange } from '@fae-suite/ui';

export function mount(host: HTMLElement) {
  host.innerHTML = `<div class="widget">
    <strong>Tag input &amp; date range picker</strong>
    <div class="widget-field">Packages<div data-packages></div></div>
    <div class="widget-field">Testing window<div data-dates></div></div>
    <div class="sample-heading"><div data-checks></div><div data-submit></div></div>
    <div data-notice></div>
  </div>`;
  let packages = ['UI', 'Grid', 'Charts'];
  let window: TemporalRange = { start: '2027-01-12', end: '2027-01-17' };
  let checks = true;
  const tagOptions = () => ({
    label: 'Packages', value: packages, placeholder: 'Add…', fill: true, maxSelected: 6,
    onChange(value: string[]) { packages = value; tags.update(tagOptions()); dismiss(); },
  });
  const tags = createTagInput(host.querySelector('[data-packages]')!, tagOptions());
  const dateOptions = (): DateOrTimeSettings<'range'> => ({
    ariaLabel: 'Testing window', mode: 'range', value: window,
    onChange(value) { window = value; dates.update(dateOptions()); dismiss(); },
  });
  const dates = createDatePicker(host.querySelector('[data-dates]')!, dateOptions());
  const checkOptions = () => ({
    label: 'Run tests', checked: checks,
    onChange(value: boolean) { checks = value; box.update(checkOptions()); dismiss(); },
  });
  const box = createCheckbox(host.querySelector('[data-checks]')!, checkOptions());
  let notice: ReturnType<typeof createToast> | undefined;
  function dismiss() { notice?.dispose(); notice = undefined; }
  const button = createActionButton(host.querySelector('[data-submit]')!, {
    kind: 'standard', content: 'Preview plan', onClick() {
      dismiss();
      const ready = !!(packages.length && window.start && window.end);
      notice = createToast(host.querySelector('[data-notice]')!, {
        tone: ready ? 'success' : 'warning',
        title: ready ? packages.join(', ') : 'Add packages and a date range',
        details: ready ? [(checks ? 'Test and release' : 'Release') + ' by ' + window.end] : [],
        onDismiss: dismiss,
      });
    },
  });
  return () => { dismiss(); [button, box, dates, tags].forEach(item => item.dispose()); };
}
