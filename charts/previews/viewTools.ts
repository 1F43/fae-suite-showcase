/** Shows view tools with click handling in a working example. */

import { createActionButton, createTabSelector } from '@fae-suite/ui/dom';
import { createRangeNavigator, type ChartDragMode, type ChartInteractionTools } from '@fae-suite/charts-core';
import { observeTheme } from './preview';
import type { ChartProps } from './props';

const labels: Record<ChartDragMode, string> = { pan: 'Pan', 'box-zoom': 'Box zoom', brush: 'Brush', lasso: 'Lasso' };

export function mountViewTools(plot: HTMLElement, props: ChartProps, tools: ChartInteractionTools, range = true) {
  if (tools.modes.length < 2) return () => {};
  const row = plot.ownerDocument.createElement('div');
  row.className = 'chart-view-actions';
  plot.before(row);
  const rotate = !tools.modes.includes('box-zoom');
  const options = tools.modes.map(value => ({ value, label: value === 'pan' && rotate ? 'Rotate' : labels[value] }));
  const settings = { ariaLabel: 'Chart drag mode', options, value: 'pan',
    onChange(value: string) {
      const option = options.find(item => item.value === value);
      if (!option) return;
      tools.setMode(option.value);
      mode.update({ ...settings, value });
    },
  };
  const mode = createTabSelector(row, settings);
  const state = document.createElement('div');
  state.className = 'chart-selection-state';
  state.hidden = true;
  const count = document.createElement('output');
  count.setAttribute('aria-live', 'polite');
  state.append(count);
  row.append(state);
  const clear = createActionButton(state, { kind: 'standard', content: 'Clear selection', onClick: tools.clearSelection });
  const stop = tools.subscribeSelection(selection => {
    state.hidden = !selection.length;
    count.textContent = selection.length ? `${selection.length} selected` : '';
  });
  const disposeRange = range ? mountRangeNavigator(plot, props, tools) : undefined;
  return () => { disposeRange?.(); stop(); clear.dispose(); mode.dispose(); row.remove(); };
}

function mountRangeNavigator(plot: HTMLElement, props: ChartProps, tools: ChartInteractionTools) {
  const host = plot.ownerDocument.createElement('div');
  plot.after(host);
  const navigator = createRangeNavigator(host, tools);
  const stopTheme = observeTheme(navigator.refreshTheme, plot);
  props.navigator = true;
  props.toggle('Range navigator', true, visible => { props.navigator = visible; host.hidden = !visible; });
  return () => { stopTheme(); navigator.dispose(); host.remove(); };
}
