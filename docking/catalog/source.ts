/** Manages click actions for source. */

import type { CodeFile } from '@fae-suite/ui/dom';
import type { PreviewSettings, ViewSettings } from '../previewSettings';

import measureCode from './measure.ts?raw';
import measureStyles from './measure.css?raw';

function literal(options: object) {
  return '{ ' + Object.entries(options).map(([key, value]) => key + ': ' + JSON.stringify(value)).join(', ') + ' }';
}

function workspaceOptions({ appearance, keyboardShortcuts, closeBehavior }: PreviewSettings) {
  return [
    ...(keyboardShortcuts === undefined ? [] : ['keyboardShortcuts: ' + keyboardShortcuts]),
    ...(closeBehavior === undefined ? [] : ['closeBehavior: ' + JSON.stringify(closeBehavior)]),
    ...(appearance && Object.keys(appearance).length ? ['appearance: ' + literal(appearance)] : []),
  ];
}

export function configuredAdapter(code: string, options: PreviewSettings) {
  const settings = workspaceOptions(options);
  return settings.length ? code.replace('settings = {}', () => 'settings = { ' + settings.join(', ') + ' }') : code;
}

const workspace = {
  acquisition: `const layout = createDockColumn(0.55,
  createDockRow(0.58,
    leaf(['Signal', 'Routing'], 'Signal', { autoHideTabs: { Routing: 'left' } }),
    leaf('Spectrum')),
  createDockRow(0.58, leaf('Inputs'), leaf('Notes')),
);`,
  grid: `const layout = createDockColumn(0.5,
  createDockRow(0.5, leaf('Signal'), leaf('Notes')),
  createDockRow(0.5, leaf('Inputs'), leaf('Routing')),
);`,
  floating: `const layout = createDockRow(0.55,
    leaf('Signal'), leaf('Spectrum'));
`,
  windows: `const layout = createDockRow(0.55,
    leaf('Signal'), leaf('Spectrum'));
`,
};

function layoutSource(example: keyof typeof workspace) {
  const column = example === 'acquisition' || example === 'grid';
  const titles = example === 'acquisition' ? ['Signal', 'Spectrum', 'Inputs', 'Routing', 'Notes']
    : column ? ['Signal', 'Notes', 'Inputs', 'Routing'] : ['Signal', 'Spectrum', 'Notes'];
  return `import { ${column ? 'createDockColumn, ' : ''}createDockLeaf, createDockRow, type DockGroupData } from '@fae-suite/docking';

export const titles = ${JSON.stringify(titles)};
const leaf = createDockLeaf<string, DockGroupData>;
export ${workspace[example].trim()}
`;
}

function workspaceSource(example: keyof typeof workspace, settings: PreviewSettings) {
  const floating = example === 'floating';
  const windows = example === 'windows';
  return `import { createDock } from '@fae-suite/docking';
import { layout, titles } from './layout';
${windows ? "import { createActionButton } from '@fae-suite/ui/dom';\n" : ''}import '@fae-suite/docking/browser.css';
import { measurePane } from './measure';
import './workspace.css';

export function mount(host: HTMLElement) {
  host.classList.add('example-dock-host');
  const surface = host.appendChild(document.createElement('div'));
  surface.className = 'example-dock-surface';
  let serial = 0;
  const dock = createDock(surface, {
    layout,
    panels: Object.fromEntries(
      titles.map(title => [title, {${windows ? '\n        allowNativePopout: true,' : ''}
        mount(body: HTMLElement) { return { dispose: measurePane(body) }; },
      }]),
    ),
    onAddTab(reference, owner) {
      owner.addPanel({
        id: 'Notes:' + ++serial, component: 'Notes', title: 'Notes ' + serial,
        position: reference ? { referencePanel: reference, direction: 'center' } : undefined,
      });
    },
    ${workspaceOptions(settings).map(option => option + ',').join('\n    ')}
  });${floating ? `
  dock.floatPanel('Signal', { x: 24, y: 24, width: 280, height: 180 });` : ''}${windows ? `
  const open = createActionButton(host, {
    kind: 'standard', content: 'Open group in new window',
    onClick: () => dock.popoutGroup('Signal'),
  });` : ''}

  return () => {
    ${windows ? 'open.dispose();\n    ' : ''}dock.dispose();
    surface.remove();
  };
}
`;
}

function viewSource(key: 'split' | 'layout-grid' | 'pane', view: ViewSettings) {
  const { direction, ratio, secondDirection, secondRatio, expanded, locale: _locale, ...options } = view;
  const views = {
    split: { create: 'createSplitview', args: `[pane('left', 'Explorer'), pane('main', 'Editor')]` },
    'layout-grid': { create: 'createGridview', args: `[
      pane('left', 'Explorer'),
      pane('main', 'Editor'),
      pane('right', 'Properties'),
    ], {
      direction: '${direction}', ratio: ${ratio}, first: 'left',
      second: { direction: '${secondDirection}', ratio: ${secondRatio}, first: 'main', second: 'right' },
    }` },
    pane: { create: 'createPaneview', args: `[
      pane('left', 'Explorer'),
      pane('main', 'Editor'),
      { ...pane('right', 'Properties'), expanded: ${expanded} },
    ]` },
  };

  const { create, args } = views[key];
  return `import { ${create}, type LayoutPane } from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';
import { measurePane } from './measure';
import './workspace.css';

function pane(id: string, title: string): LayoutPane {
  return { id, title, mount: measurePane };
}

export function mount(host: HTMLElement) {
  host.classList.add('example-dock-host');
  const view = ${create}(host, ${args}, ${literal(key === 'split' ? { direction, ...options } : options)});
  return () => view.dispose();
}
`;
}

type ViewKey = Parameters<typeof viewSource>[0];
export type ExampleKey = keyof typeof workspace | ViewKey;

export function exampleSource(key: ExampleKey, settings: PreviewSettings): CodeFile[] {
  return [
    { name: 'example.ts', code: Object.hasOwn(workspace, key)
      ? workspaceSource(key as keyof typeof workspace, settings) : viewSource(key as ViewKey, settings.view!) },
    ...(Object.hasOwn(workspace, key) ? [{ name: 'layout.ts', code: layoutSource(key as keyof typeof workspace) }] : []),
    { name: 'measure.ts', code: measureCode },
    { name: 'measure.css', code: measureStyles },
    { name: 'workspace.css', code: `.example-dock-host {
  position: relative;
  display: flex;
  flex-direction: column;
  min-inline-size: 0;
  block-size: var(--docs-dock-height, 26rem);
  background: var(--surface-primary);
}

.example-dock-surface {
  flex: 1;
  min-block-size: 0;
}
` },
  ];
}
