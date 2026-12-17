/** Manages value changes and click actions for layout preview. */

import { createDock, createDockColumn, createDockLeaf, createDockRow } from '@fae-suite/docking';
import { createActionButton, createComboBox, createDatePicker, createNumberInput, type DateOrTimeSettings } from '@fae-suite/ui';
import { createReport } from './traffic-preview';

export function mount(host: HTMLElement) {
  host.innerHTML = `<div class="report-toolbar">
    <strong>Site traffic</strong>
    <div class="report-field">End date <div data-field="date"></div></div>
    <div class="report-field">Range <div data-field="days"></div></div>
    <div class="report-field">Chart <div data-field="plot"></div></div>
    <div data-field="reset"></div>
  </div><div class="layout-dock"></div>`;
  const field = (key: string) => host.querySelector<HTMLElement>('[data-field="' + key + '"]')!;
  const report = createReport();
  const { state } = report;
  const dates = (): DateOrTimeSettings => ({
    ariaLabel: 'End date', value: state.end, clearable: false,
    onChange(value) {
      if (typeof value === 'string' && value) report.update({ end: value });
      picker.update(dates());
    },
  });
  const picker = createDatePicker(field('date'), dates());
  const range = () => ({
    ariaLabel: 'Days', value: state.days, unit: 'days', min: 7, max: 90,
    onChange(days: number) {
      if (Number.isInteger(days) && days >= 7 && days <= 90) {
        report.update({ days });
        input.update(range());
      }
    },
  });
  const input = createNumberInput(field('days'), range());
  const charts = () => ({
    ariaLabel: 'Chart type', value: state.plot,
    options: [{ label: 'Area', value: 'area' }, { label: 'Line', value: 'line' }, { label: 'Bar', value: 'bar' }],
    onChange(plot: string) { report.update({ plot }); combo.update(charts()); },
  });
  const combo = createComboBox(field('plot'), charts());
  const layout = () => {
    const chart = createDockLeaf(['Traffic']);
    const details = createDockLeaf(['Data', 'Settings'], 'Data');
    return host.clientWidth < 700 ? createDockColumn(.54, chart, details) : createDockRow(.63, chart, details);
  };
  const dock = createDock(host.querySelector('.layout-dock')!, {
    panels: {
      Traffic: { mount: report.plot },
      Data: { mount: report.table },
      Settings: { mount: report.settings },
    },
    layout: layout(),
    appearance: {
      showClose: false, showAddButton: false, showMenuButton: false, showGroupPin: false,
      showPinButton: false, showCollapseButton: false, showDockButton: false, allowDrag: true,
    },
  });
  const reset = createActionButton(field('reset'), {
    kind: 'standard', content: 'Reset layout', onClick: () => dock.setLayout(layout()),
  });
  let stacked = host.clientWidth < 700;
  const observer = new ResizeObserver(() => {
    if (stacked === (host.clientWidth < 700)) return;
    stacked = host.clientWidth < 700;
    dock.setLayout(layout());
  });
  observer.observe(host);
  return () => {
    observer.disconnect();
    for (const control of [reset, dock, combo, input, picker]) control.dispose();
  };
}
