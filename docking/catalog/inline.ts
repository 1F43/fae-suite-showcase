/** Manages click actions for inline. */

import {
  createDock, createDockColumn, createDockLeaf, createDockRow, createGridview, createPaneview, createSplitview,
  type DockGroupData, type LayoutPane,
} from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';
import { createActionButton } from '@fae-suite/ui/dom';
import type { PreviewSettings } from '../previewSettings';
import { measurePane } from './measure';
import type { ExampleKey } from './source';

function pane(id: string, title: string): LayoutPane {
  return { id, title, mount: measurePane };
}

const leaf = createDockLeaf<string, DockGroupData>;

export function mountInline(host: HTMLElement, key: ExampleKey, settings: PreviewSettings) {
  const { view, ...options } = settings;
  if (view) {
    const { direction = 'row', ratio = 0.5, secondDirection = 'column', secondRatio = 0.5, expanded, ...rest } = view;
    const left = pane('left', 'Explorer');
    const main = pane('main', 'Editor');
    const right = pane('right', 'Properties');
    const layout = key === 'split' ? createSplitview(host, [left, main], { direction, ...rest })
      : key === 'pane' ? createPaneview(host, [left, main, { ...right, expanded }], rest)
      : createGridview(host, [left, main, right], {
        direction, ratio, first: left.id,
        second: { direction: secondDirection, ratio: secondRatio, first: main.id, second: right.id },
      }, rest);
    return () => layout.dispose();
  }

  const surface = host.appendChild(document.createElement('div'));
  surface.className = 'example-dock-surface';
  const layout = key === 'acquisition'
    ? createDockColumn(0.55,
      createDockRow(0.58, leaf(['Signal', 'Routing'], 'Signal', { autoHideTabs: { Routing: 'left' } }), leaf('Spectrum')),
      createDockRow(0.58, leaf('Inputs'), leaf('Notes')))
    : key === 'grid'
      ? createDockColumn(0.5, createDockRow(0.5, leaf('Signal'), leaf('Notes')), createDockRow(0.5, leaf('Inputs'), leaf('Routing')))
      : createDockRow(0.55, leaf('Signal'), leaf('Spectrum'));
  let serial = 0;
  const dock = createDock(surface, {
    ...options, layout,
    panels: Object.fromEntries(['Signal', 'Spectrum', 'Routing', 'Inputs', 'Notes'].map(title => [
      title, { allowNativePopout: key === 'windows', mount(body: HTMLElement) { return { dispose: measurePane(body) }; } },
    ])),
    onAddTab(reference, owner) {
      owner.addPanel({
        id: 'Notes:' + ++serial, component: 'Notes', title: 'Notes ' + serial,
        position: reference ? { referencePanel: reference, direction: 'center' } : undefined,
      });
    },
  });
  if (key === 'floating') dock.floatPanel('Signal', { x: 24, y: 24, width: 280, height: 180 });
  const open = key === 'windows' ? createActionButton(host, {
    kind: 'standard', content: 'Open group in new window', onClick: () => dock.popoutGroup('Signal'),
  }) : undefined;
  return () => { open?.dispose(); dock.dispose(); surface.remove(); };
}
