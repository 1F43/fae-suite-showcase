/** Builds docking guide views that pair instructions with live examples and source files. */

export function dockGuide(id: string, snippet: string) {
  if (id === 'splitter') {
    return `import { createSplitter } from '@fae-suite/docking';
import { options } from './splitter-options';
import './columns.css';

export function mount(host: HTMLElement) {
  const row = document.createElement('div');
  row.className = 'columns';
  const left = document.createElement('section');
  const right = document.createElement('section');
  left.textContent = 'Files';
  right.textContent = 'Editor';
  row.append(left, right);
  host.append(row);
  const measure = () => left.offsetWidth + right.offsetWidth;
  function resize(ratio: number) {
    left.style.flexGrow = String(ratio);
    right.style.flexGrow = String(1 - ratio);
    splitter.update(options(ratio, resize, measure));
  }
  const splitter = createSplitter(row, options(0.5, resize, measure));
  right.before(splitter.element);
  return () => { splitter.dispose(); row.remove(); };
}
`;
  }
  const actions: Record<string, string> = {
    panels: `action('Open report', () => openDocument(dock));`,
    persistence: `action('Save layout', () => saveWorkspace(dock));
  action('Restore layout', () => restoreWorkspace(dock));`,
    tabs: `dock.activate('document');
  dock.rename('document', 'Quarterly report');
  dock.pin('document', true);
  dock.setHeaderPosition('document', 'bottom');
  dock.setTabGroup('notes', {
    id: 'research', label: 'Research', tabs: ['notes', 'scratch'], collapsed: false,
  });`,
    'workspace-api': `let locked = false;
  const toggle = action('Lock layout', () => {
    locked = !locked;
    toggle.textContent = locked ? 'Unlock layout' : 'Lock layout';
  });
  const stop = dock.on('beforeLayoutChange', ({ preventDefault }) => {
    if (locked) preventDefault();
  });`,
    'panel-api': `const label = document.createElement('output');
  toolbar.append(label);
  const panel = dock.getPanelHandle('summary');
  const render = (data: unknown) => { label.value = typeof data === 'string' ? data : 'No summary yet'; };
  render(panel.data);
  const stop = panel.onDataChange(render);
  let revision = 0;
  action('Update summary', () => dock.setPanelData('summary', 'Revision ' + ++revision));`,
    customization: '',
  };
  const initial = id === 'tabs' ? `{ id: 'document', component: 'Editor' },
      { id: 'notes', component: 'Notes', position: { referencePanel: 'document', direction: 'center' } },
      { id: 'scratch', component: 'Notes', position: { referencePanel: 'notes', direction: 'center' } }`
    : id === 'panel-api' ? `{ id: 'summary', component: 'Summary' }`
    : `{ id: 'editor', component: 'Editor' },
      { id: 'notes', component: 'Notes', position: { referencePanel: 'editor', direction: 'right' } }`;
  const toolbar = !['tabs', 'customization'].includes(id);
  return `import { createDock } from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';
${snippet}
export function mount(host: HTMLElement) {
  const surface = document.createElement('div');
  surface.style.height = '60vh';
  ${toolbar ? `const toolbar = document.createElement('div');
  function action(title: string, run: () => void) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = title;
    button.onclick = run;
    toolbar.append(button);
    return button;
  }
  host.append(toolbar, surface);` : 'host.append(surface);'}
  const dock = createDock(surface, {
    panels: {
      ${id === 'panel-api' ? 'Summary,' : `Editor: { title: 'Editor', mount(body) { body.textContent = 'Report editor'; } },
      Notes: { title: 'Notes', mount(body, id) { body.textContent = id; } },`}
    },
    initialPanels: [
      ${initial},
    ],${id === 'customization' ? `
    appearance: { tabPosition: 'top', tabOverflow: 'menu', showMaximize: true, gap: 6 },` : ''}
  });
  ${actions[id]}
  return () => {
    ${id.endsWith('-api') ? 'stop();\n    ' : ''}dock.dispose();
    ${toolbar ? 'toolbar.remove();\n    ' : ''}surface.remove();
  };
}
`;
}
