/** Starts the showcase, attaches navigation, and mounts views for the current route. */

import {
  collectDockTabIds,
  createDock,
  deserializeDockLayout,
  type BrowserLayout,
  type BrowserDock,
  type DockGroupData,
} from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';
import { attachScrollArea, createIcon, createLink, createTabSelector, createToolbarDropdown,
  type ColorTheme, type IconName } from '@fae-suite/ui/dom';
import { createDocsTheme } from '@fae-suite/docs/theme';
import './catalog.css';
import './playground.css';
import './instruments.css';
import { acquisitionBar, panels } from './panels';
import { mountControls } from './controls';
import { demoStorageKey } from './storage';
import { demoButton, setDemoTheme } from './ui';
import { connectPreview, previewSettings } from './previewSettings';
import { workspaceAppearance, presets, workspaceLayout, type Preset } from './workspacePresets';

const get = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const host = get('workspace'),
  status = get('status');
let statusTimer: number | undefined;
function showStatus(message: string) {
  window.clearTimeout(statusTimer);
  status.textContent = message;
  if (message) statusTimer = window.setTimeout(() => { status.textContent = ''; }, 4000);
}
const params = new URLSearchParams(location.search);
const embedded = params.has('embed');
if (embedded) document.body.classList.add('catalog-embed');
function requestedPreset() {
  const value = new URLSearchParams(location.search).get('preset') ?? 'acquisition';
  return Object.hasOwn(presets, value) ? value as Preset : 'acquisition';
}
const initialPreset = requestedPreset();
function applyTheme(theme: ColorTheme) {
  setDemoTheme(document.documentElement, theme === 'light' ? 'light' : 'default');
}
const theme = embedded ? undefined : createDocsTheme(get('playground-theme'), import.meta.env.BASE_URL + 'docking/', {
  onChange: applyTheme,
  legacyTheme() {
    try {
      const previous = JSON.parse(sessionStorage.getItem(demoStorageKey('settings', initialPreset)) ?? '{}');
      const legacy = previous?.['option-theme'];
      if (legacy === 'light' || legacy === 'default') return legacy === 'light' ? 'light' : 'dark';
    } catch {}
  },
});
if (embedded) applyTheme(params.get('theme') === 'light' ? 'light' : 'dark');
const changeTheme = theme?.setMode ?? applyTheme;
const presetKeys = Object.keys(presets) as Preset[];

const surfaces = new Map<Preset, HTMLElement>();
const sessions = new Map<Preset, { dock: BrowserDock; defaults: BrowserDock['options'] }>();
let preset: Preset;
let dock: BrowserDock;
let controls: ReturnType<typeof mountControls> | undefined;
function presetLayout(value: Preset) {
  const width = host.clientWidth;
  surfaces.get(value)?.toggleAttribute('data-wide-layout', !embedded && width >= 560);
  return workspaceLayout(value, width, host.clientHeight, embedded);
}
function createWorkspace(key: Preset, surface: HTMLElement) {
  const workspace = createDock(surface, {
    layout: presetLayout(key),
    keyboardShortcuts: previewSettings()?.keyboardShortcuts,
    closeBehavior: previewSettings()?.closeBehavior,
    panels: {
      ...panels,
      Notes: {
        ...panels.Notes,
        contextMenu: ({ panelId, dock }, items) => [
          ...items,
          {
            id: 'reset-notebook',
            label: 'Reset notebook',
            icon: 'restore',
            disabled: !dock.getPanelData(panelId),
            run: () => dock.setPanelData(panelId, null),
          },
        ],
      },
      Acquisition: acquisitionBar,
    },
    fixedBars: [{ id: 'acquisition-toolbar', component: 'Acquisition', edge: 'top', height: 40 }],
    appearance: { ...workspaceAppearance, ...presets[key].appearance },
    onAddTab: (reference, owner) => addInstance('Notes', reference, owner),
    onLayoutChange: sync,
  });
  workspace.on('popoutResult', ({ result }) => {
    if (workspace !== dock) return;
    showStatus({
      opened: 'Group open in a separate window',
      unsafe: 'This group contains a panel that needs to stay in this window.',
      blocked: 'Allow pop-ups for this site to open the group.',
      unavailable: 'This group cannot open in a new window from its current position.',
    }[result]);
  });
  const session = { dock: workspace, defaults: workspace.options };
  sessions.set(key, session);
  return session;
}

function action(id: string, content: string | Node, onClick: () => void, tooltip?: string, label?: string) {
  const slot = get(id);
  const className = label ? 'workspace-action workspace-icon-button' : 'workspace-action';
  const button = demoButton(slot, { content, tooltip, label, onClick, className });
  slot.replaceWith(button.element);
  button.element.id = id;
  return button;
}
function icon(name: IconName, mirrored = false) {
  const host = document.createElement('span');
  if (mirrored) host.className = 'workspace-icon-mirror';
  createIcon(host, { name });
  return host;
}
function iconLabel(name: IconName, text: string) {
  const content = document.createElement('span');
  const caption = document.createElement('span');
  caption.textContent = text;
  content.className = 'workspace-action-label';
  content.append(icon(name), caption);
  return content;
}
const undo = action('undo', icon('ResetIcon'), () => dock.undo(), 'Undo layout change', 'Undo');
const redo = action('redo', icon('ResetIcon', true), () => dock.redo(), 'Redo layout change', 'Redo');
function sync() {
  undo.update({ disabled: !dock?.canUndo });
  redo.update({ disabled: !dock?.canRedo });
}
const add = createToolbarDropdown(get('add'), {
  label: 'Add panel', hideTitle: true, showChevron: false, icon: icon('PlusIcon'), side: 'bottom',
  className: 'workspace-action', showTooltips: true,
  items: Object.keys(panels).map((label) => ({ label, action: () => addInstance(label) })),
});
let serial = 0;
function addInstance(kind: string, reference?: string, workspace = dock) {
  const ids = new Set(collectDockTabIds(workspace.layout));
  let id: string;
  do {
    id = kind + ':' + ++serial;
  } while (ids.has(id));
  workspace.addPanel({
    id,
    component: kind,
    title: kind + ' ' + serial,
    position: reference ? { referencePanel: reference, direction: 'center' } : undefined,
  });
}
action('show-toolbar', icon('VisibilityIcon'), () => dock.setFixedBarVisible('acquisition-toolbar', true), 'Show acquisition toolbar', 'Show acquisition toolbar');
const popout = action('open-window', 'Open group in new window', () => dock.popoutGroup('Signal'));
action('reset-layout', iconLabel('ResetIcon', 'Reset layout'), () => {
  for (const group of dock.getPopouts()) dock.returnPopout(group.panelIds[0]);
  dock.closeFlyout();
  controls?.reset();
  dock.setFixedBarVisible('acquisition-toolbar', true);
  dock.setLayout(presetLayout(preset));
  showStatus('Layout reset to its preset');
});
action('save', iconLabel('ExportIcon', 'Save layout'), () => {
  try {
    localStorage.setItem(demoStorageKey('layout', preset), dock.saveLayout());
    showStatus('Saved on this device');
  } catch {
    showStatus('Storage is unavailable');
  }
});
// Earlier playground saves used the panel type as an ID prefix.
function restorePanelTypes(node: BrowserLayout) {
  if (node.type === 'split') {
    restorePanelTypes(node.first);
    restorePanelTypes(node.second);
    return;
  }
  for (const id of node.tabs) {
    const [type] = id.split(':');
    if (!node.tabComponents?.[id] && !(id in panels)) {
      (node.tabComponents ??= {})[id] = Object.hasOwn(panels, type) ? type : 'Notes';
      (node.tabNames ??= {})[id] ??= id.replace(':', ' ');
    }
  }
}
action('restore', iconLabel('FolderOpenIcon', 'Restore layout'), () => {
  try {
    const saved = localStorage.getItem(demoStorageKey('layout', preset));
    if (saved) {
      const layout = deserializeDockLayout<DockGroupData>(saved);
      restorePanelTypes(layout);
      dock.setLayout(layout);
    }
    showStatus(saved ? 'Layout restored' : 'Save a layout first');
  } catch {
    showStatus('The saved layout could not be restored');
  }
});
action('defaults', iconLabel('ResetIcon', 'Reset'), () => controls?.reset(), 'Restore default options');
const settings = get('settings-viewport');
const disposeScroll = attachScrollArea(settings.parentElement!, settings);
const drawer = get('options-panel');
const optionButton = action('options-toggle', icon('SettingsIcon'), () => {
  showOptions(drawer.inert);
  if (!drawer.inert) heading.focus({ preventScroll: true });
}, 'Show options', 'Options');
const toggle = optionButton.element;
toggle.setAttribute('aria-controls', 'options-panel');
const heading = get('options-heading');
const commands = get('workspace-actions');
function showOptions(open: boolean) {
  const returnFocus = !open && drawer.contains(document.activeElement);
  if (open) heading.before(toggle);
  else commands.append(toggle);
  if (returnFocus) toggle.focus({ preventScroll: true });
  drawer.parentElement!.toggleAttribute('data-options-open', open);
  drawer.inert = !open;
  drawer.setAttribute('aria-hidden', String(!open));
  toggle.setAttribute('aria-expanded', String(open));
  optionButton.update({ tooltip: open ? 'Hide options' : 'Show options' });
}
showOptions(false);
if (previewSettings()) toggle.hidden = true;
function dismissOptions(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.defaultPrevented || !drawer.contains(event.target as Node)) return;
  if (!host.querySelector('[data-gesture]')) showOptions(false);
}
window.addEventListener('keydown', dismissOptions);
const tabOptions = presetKeys.map(value => ({
  value, label: presets[value].title, id: 'layout-tab-' + value, ariaControls: 'layout-panel-' + value,
}));
for (const value of embedded ? [initialPreset] : presetKeys) {
  const surface = host.appendChild(document.createElement('div'));
  surface.id = 'layout-panel-' + value;
  surface.className = 'playground-workspace';
  surface.hidden = true;
  if (!embedded) {
    surface.setAttribute('role', 'tabpanel');
    surface.setAttribute('aria-labelledby', 'layout-tab-' + value);
    surface.tabIndex = 0;
  }
  surfaces.set(value, surface);
}
const docsLinkSettings = {
  label: 'Docs', className: 'ui-standard-button', variant: 'quiet', underline: 'none',
} as const;
const docsLink = embedded ? undefined : createLink(get('playground-docs'), docsLinkSettings);
const tabSettings = {
  ariaLabel: 'Playground layouts',
  keyboardActivation: 'manual' as const,
  options: tabOptions,
  onChange(value: string) {
    const next = value as Preset;
    if (next === preset) return;
    const url = new URL(location.href);
    if (next === 'acquisition') url.searchParams.delete('preset');
    else url.searchParams.set('preset', next);
    history.pushState(history.state, '', url);
    selectPreset(next);
  },
};
const layoutTabs = embedded ? undefined : createTabSelector(get('layout-tabs'), { ...tabSettings, value: initialPreset });
function selectPreset(value: Preset) {
  if (value === preset) return;
  controls?.dispose();
  if (preset !== undefined) surfaces.get(preset)!.hidden = true;
  const surface = surfaces.get(value)!;
  surface.hidden = false;
  host.scrollLeft = 0;
  const session = sessions.get(value) ?? createWorkspace(value, surface);
  dock = session.dock;
  preset = value;
  layoutTabs?.update({ ...tabSettings, value });
  docsLink?.update({ ...docsLinkSettings, href: './docking/' + presets[value].docsPage + '/' });
  popout.element.hidden = value !== 'windows';
  showStatus('');
  if (!previewSettings()) controls = mountControls(get<HTMLFormElement>('controls'), host, dock, preset, changeTheme, session.defaults);
  sync();
}
function restorePresetFromUrl() {
  selectPreset(requestedPreset());
}
selectPreset(initialPreset);
const stopPreview = connectPreview(() => dock);
if (!embedded) window.addEventListener('popstate', restorePresetFromUrl);
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    stopPreview();
    window.clearTimeout(statusTimer);
    window.removeEventListener('keydown', dismissOptions);
    window.removeEventListener('popstate', restorePresetFromUrl);
    disposeScroll();
    controls?.dispose();
    layoutTabs?.dispose();
    docsLink?.dispose();
    theme?.dispose();
    add.dispose();
    for (const session of sessions.values()) session.dock.dispose();
    for (const surface of surfaces.values()) surface.remove();
  });
