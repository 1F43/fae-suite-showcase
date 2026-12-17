/** Shows how to configure resize with min ratio, max ratio, and get container size. */

import { createSplitter, type StandaloneSplitterOptions } from '@fae-suite/ui/splitter';
import { el } from '../view';

export function mount(host: HTMLElement, { direction = 'vertical', ratio = 0.5, ...props }: Partial<Pick<StandaloneSplitterOptions,
  'direction' | 'ratio' | 'minRatio' | 'maxRatio' | 'thickness' | 'margin'>> = {}) {
  const layout = el('div', 'split-demo');
  const divider = el('div', 'split-divider');
  const first = el('section');
  const second = el('section');
  layout.append(first, divider, second);
  host.append(layout);

  const vertical = direction === 'vertical';
  const extent = vertical ? 'clientWidth' : 'clientHeight';
  function sizePanes(value: number) {
    first.textContent = Math.round(value * 100) + '%';
    second.textContent = 100 - Math.round(value * 100) + '%';
    const tracks = `minmax(0, ${value}fr) auto minmax(0, ${1 - value}fr)`;
    layout.style.gridTemplateColumns = vertical ? tracks : 'minmax(0, 1fr)';
    layout.style.gridTemplateRows = vertical ? 'minmax(0, 1fr)' : tracks;
  }
  const options: StandaloneSplitterOptions = {
    direction,
    ratio,
    minRatio: 0.15,
    maxRatio: 0.85,
    ...props,
    label: 'Resize panes',
    getContainerSize: () => layout[extent] - divider[extent],
    onRatioChange(ratio) {
      options.ratio = ratio;
      sizePanes(ratio);
      splitter.update(options);
    },
  };
  sizePanes(ratio);
  const splitter = createSplitter(divider, options);
  return splitter.dispose;
}
