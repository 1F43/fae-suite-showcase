/** Provides workspace presets for docking. */

import {
  createDockColumn, createDockLeaf, createDockRow,
  type BrowserLayout, type DockAppearance, type DockGroupData,
} from '@fae-suite/docking';

export const workspaceAppearance = {
  defaultDockEdge: 'right' as const, hideWhenNarrow: true, showAddButton: true,
  showClose: true, showMaximize: true, showGroupPin: true,
};

export const presets = {
  acquisition: { title: 'Acquisition desk', docsPage: 'acquisition', appearance: {} },
  grid: { title: 'Compact grid', docsPage: 'compact-grid', appearance: { gap: 2, tabHeight: 25, panelPadding: 2 } },
  floating: { title: 'Floating studio', docsPage: 'floating', appearance: { autoFloatOnDrag: true, snapFloatingGroups: true } },
  windows: { title: 'Window transfer', docsPage: 'windows', appearance: { showGroupPin: false } },
} satisfies Record<string, { title: string; docsPage: string; appearance: Partial<DockAppearance> }>;

export type Preset = keyof typeof presets;

const leaf = createDockLeaf<string, DockGroupData>;
const row = createDockRow<string, DockGroupData>;
const column = createDockColumn<string, DockGroupData>;
const signalTabs = { autoHideTabs: { Routing: 'left', Presets: 'left' } } satisfies DockGroupData;
const reference = {
  tabComponents: { 'Spectrum:reference': 'Spectrum' }, tabNames: { 'Spectrum:reference': 'Reference' },
} satisfies DockGroupData;
const notebook = {
  tabComponents: { 'Events:log': 'Events', 'Measurements:live': 'Measurements' },
  tabNames: { 'Events:log': 'Acquisition log', 'Measurements:live': 'Live readings' },
} satisfies DockGroupData;
const inputTabs = { autoHideTabs: { Measurements: 'bottom', Events: 'bottom' } } satisfies DockGroupData;

function acquisition(narrow: boolean, embedded: boolean) {
  if (narrow) return column(0.48,
    leaf(['Signal', 'Embed', 'Spectrum', 'Spectrum:reference', 'Routing', 'Presets'], 'Signal', { ...signalTabs, ...reference }),
    leaf(['Notes', 'Inputs', 'Events:log', 'Measurements:live', 'Measurements', 'Events'], 'Notes', { ...notebook, ...inputTabs }),
  );
  const signal = leaf(['Signal', 'Embed', 'Routing', 'Presets'], 'Signal', signalTabs);
  const spectrum = leaf(['Spectrum', 'Spectrum:reference'], 'Spectrum', reference);
  const inputs = leaf(['Inputs', 'Measurements', 'Events'], 'Inputs', inputTabs);
  const notes = leaf(['Notes', 'Events:log', 'Measurements:live'], 'Notes', notebook);
  if (embedded) return column(0.55, row(0.58, signal, spectrum), row(0.58, inputs, notes));
  return row(0.64, column(0.67, signal, inputs), column(0.46, spectrum, notes));
}

function grid(narrow: boolean, embedded: boolean) {
  if (embedded) return column(0.5,
    narrow ? leaf(['Signal', 'Notes']) : row(0.5, leaf('Signal'), leaf('Notes')),
    narrow ? leaf(['Inputs', 'Routing']) : row(0.5, leaf('Inputs'), leaf('Routing')),
  );
  if (narrow) return column(0.38, leaf(['Signal', 'Embed', 'Spectrum']),
    column(0.52, leaf(['Routing', 'Presets', 'Inputs']), leaf(['Notes', 'Events', 'Measurements'])),
  );
  return row(0.26,
    column(0.56, leaf(['Routing', 'Presets']), leaf(['Events', 'Measurements'])),
    column(0.6, row(0.56, leaf(['Signal', 'Embed']), leaf('Spectrum')), row(0.44, leaf('Inputs'), leaf('Notes'))),
  );
}

function floating(width: number, height: number, includeSequencer: boolean, embedded: boolean) {
  const ratio = embedded ? 0.72 : 0.67;
  const bounds = {
    x: Math.round(width * 0.13), y: Math.round(height * 0.12),
    width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * 0.63)),
  };
  const main = ['Signal', includeSequencer ? 'Embed' : 'Spectrum:reference'];
  const group = [...main, 'Spectrum', 'Notes'];
  const window = row(0.57, leaf(main), column(0.53, leaf('Spectrum'), leaf('Notes')));
  const float = leaf(['Inputs', ...group], 'Inputs', {
    ...(!includeSequencer ? reference : {}),
    floatingGroups: Object.fromEntries(group.map(id => [id, 'analysis'])),
    floatingTabs: Object.fromEntries(group.map(id => [id, { ...bounds }])),
    floatingLayouts: { analysis: window },
  });
  if (embedded) return row(0.6, float, leaf(['Routing', 'Events', 'Measurements', 'Presets']));
  return row(0.7, column(0.64, float, leaf(['Events', 'Presets'])), leaf(['Measurements', 'Routing']));
}

function windows(narrow: boolean) {
  const transferable = leaf(['Signal', 'Spectrum:reference'], 'Signal', reference);
  if (narrow) return column(0.52, transferable, leaf(['Spectrum', 'Notes', 'Inputs', 'Routing', 'Presets']));
  return row(0.62,
    column(0.57, transferable, row(0.57, leaf('Notes'), leaf('Measurements'))),
    column(0.47, leaf('Spectrum'), leaf(['Inputs', 'Routing', 'Presets'])),
  );
}

export function workspaceLayout(preset: Preset, width: number, height: number, embedded: boolean): BrowserLayout {
  const narrow = width < 560;
  switch (preset) {
    case 'acquisition': return acquisition(narrow, embedded);
    case 'grid': return grid(narrow, embedded);
    case 'floating': return floating(width, height, true, embedded);
    case 'windows': return embedded ? floating(width, height, false, true) : windows(narrow);
  }
}
