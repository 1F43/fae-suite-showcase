/** Lets demo users switch between layout presets and related controls. */

import {
  createDockColumn, createDockLeaf, createDockRow, createGridview, createPaneview,
  createSplitview, type LayoutPane,
} from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';
import './playground.css';
import './instruments.css';
import { acquisitionPresets, events, measurements, routing, spectrum } from './instruments';
import './catalog.css';
import { previewSettings } from './previewSettings';
import { demoButton, prepareExample } from './ui';

const stage = document.getElementById('view-stage')!;
const actions = document.getElementById('actions')!;

function button(title: string, onClick: () => void) {
  return demoButton(actions, { className: 'workspace-action', content: title, onClick });
}
function pane(id: string, title: string, mount: typeof spectrum): LayoutPane {
  return { id, title, mount: host => mount(host)?.dispose };
}
const presets = pane('presets', 'Acquisition presets', acquisitionPresets);
const frequencies = pane('spectrum', 'Frequency spectrum', spectrum);
const buses = pane('routing', 'Signal routing', routing);
const readings = pane('measurements', 'Reference measurements', measurements);
const log = pane('log', 'Acquisition log', events);

function split() {
  const view = createSplitview(stage, [presets, frequencies], previewSettings()?.view);
  let showLog = false;
  const toggle = demoButton(actions, { content: 'Show log', active: false, onClick() {
    showLog = !showLog;
    if (showLog) view.addPane(log, { reference: 'spectrum', side: 'right' });
    else view.removePane('log');
    toggle.update({ active: showLog, content: showLog ? 'Hide log' : 'Show log' });
  } }, 'toggle');
  const resize = button('Size presets to 240 px', () => view.setPaneSize('presets', 240));
  return () => { toggle.dispose(); resize.dispose(); view.dispose(); };
}
function grid() {
  const { direction = 'row', ratio, secondDirection = 'column', secondRatio, ...options } = previewSettings()?.view ?? {};
  const view = createGridview(stage, [frequencies, buses, readings], {
    direction, ratio, first: 'spectrum',
    second: { direction: secondDirection, ratio: secondRatio, first: 'routing', second: 'measurements' },
  }, options);
  const leaf = (id: string) => createDockLeaf(id);
  const top = button('Spectrum on top', () => view.setLayout(createDockColumn(0.55, leaf('spectrum'), createDockRow(0.5, leaf('routing'), leaf('measurements')))));
  const left = button('Spectrum on left', () => view.setLayout(createDockRow(0.55, leaf('spectrum'), createDockColumn(0.5, leaf('routing'), leaf('measurements')))));
  return () => { top.dispose(); left.dispose(); view.dispose(); };
}
function stack() {
  const { expanded = false, ...options } = previewSettings()?.view ?? {};
  const view = createPaneview(stage, [presets, log, { ...buses, expanded }], options);
  const routing = button('Show routing only', () => {
    view.setExpanded('routing', true);
    for (const id of ['presets', 'log']) view.setExpanded(id, false);
  });
  const expand = button('Expand all', () => { for (const id of ['routing', 'presets', 'log']) view.setExpanded(id, true); });
  return () => { routing.dispose(); expand.dispose(); view.dispose(); };
}

const views = {
  split: { title: 'Splitview', mount: split },
  grid: { title: 'Gridview', mount: grid },
  pane: { title: 'Paneview', mount: stack },
};
const requested = new URLSearchParams(location.search).get('view') ?? 'split';
const key = Object.hasOwn(views, requested) ? requested as keyof typeof views : 'split';
stage.dataset.view = key;
if (prepareExample(key + 'view/')) {
  document.title = views[key].title + ' · Docking';
  let dispose = views[key].mount();
  function remount() {
    dispose();
    stage.replaceChildren();
    actions.replaceChildren();
    dispose = views[key].mount();
  }
  document.addEventListener('dock-preview', remount);
  if (import.meta.hot) import.meta.hot.dispose(() => {
    document.removeEventListener('dock-preview', remount);
    dispose();
  });
}
