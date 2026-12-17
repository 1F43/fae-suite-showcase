/** Shows tabs with click and keydown handling in a working example. */

import { createApplicationTabs, type ApplicationTabDefinition, type ApplicationTabGroup, type ApplicationTabsSettings } from '@fae-suite/ui';
import { el } from '../view';

function createWorkflowPanel(doc: Document, id: string, title: string) {
  const status: Record<string, string> = {
    draft: 'In preparation', review: 'Awaiting feedback', approved: 'Ready to publish',
    release: 'Scheduled for Friday', assets: 'Six files', archive: 'Two previous releases',
  };
  const panel = doc.createElement('div');
  panel.className = 'workflow-panel';
  const heading = doc.createElement('h2');
  heading.textContent = title;
  panel.append(heading, status[id] ?? 'New workspace');
  return panel;
}

function initialWorkflowTabs() {
  return [
    { id: 'draft', label: 'Draft', groupId: 'planning' }, { id: 'review', label: 'Review', groupId: 'planning' },
    { id: 'approved', label: 'Approved', groupId: 'planning' }, { id: 'release', label: 'Release' },
    { id: 'assets', label: 'Assets', groupId: 'library' }, { id: 'archive', label: 'Archive', groupId: 'library' },
  ];
}

function moveWorkflowTab<T extends { id: string }>(tabs: readonly T[], from: string, to: string) {
  const next = [...tabs];
  const source = next.findIndex(tab => tab.id === from), target = next.findIndex(tab => tab.id === to);
  if (source >= 0 && target >= 0) next.splice(target, 0, next.splice(source, 1)[0]);
  return next;
}

function createWorkflowModel(doc: Document, refresh: () => void) {
  const panels = new Map<string, HTMLElement>();
  let tabs: readonly ApplicationTabDefinition[] = initialWorkflowTabs();
  let groups: readonly ApplicationTabGroup[] = [
    { id: 'planning', label: 'Planning' },
    { id: 'library', label: 'Library', color: 'var(--success-color)' },
  ];
  let activeTabId = 'draft';
  let nextId = 1;
  let popupOpen = false;
  let result = '';
  const trigger = doc.createElement('button');
  trigger.type = 'button';
  trigger.className = 'ui-standard-button';
  trigger.textContent = 'Add tab';
  const popup = doc.createElement('div');
  const add = doc.createElement('button');
  add.type = 'button';
  add.className = 'ui-standard-button';
  add.textContent = 'New workspace';
  const notes = doc.createElement('button');
  notes.type = 'button';
  notes.className = 'ui-standard-button';
  notes.textContent = 'New notes';
  popup.append(add, notes);
  function addTab(name: string) {
    const tab = { id: 'workspace-' + nextId, label: name + ' ' + nextId++ };
    tabs = [...tabs, tab];
    activeTabId = tab.id;
    popupOpen = false;
    result = 'Added ' + tab.label;
    refresh();
  }
  add.onclick = () => addTab('Workspace');
  notes.onclick = () => addTab('Notes');
  const popupControl: NonNullable<ApplicationTabsSettings['addPopupControl']> = {
    onOpenChange(open) { popupOpen = open; refresh(); if (open) queueMicrotask(() => add.focus()); },
    renderTrigger(actions) {
      trigger.setAttribute('aria-expanded', String(actions.open));
      trigger.onclick = () => actions.setOpen(!actions.open);
      return trigger;
    },
    renderPopup(actions) {
      popup.onkeydown = event => { if (event.key === 'Escape') { actions.close(); trigger.focus(); } };
      return popup;
    },
  };
  const settings = (): ApplicationTabsSettings => ({
    tabs, groups, activeTabId, ariaLabel: 'Workflow',
    minimumTabCount: 1,
    keepPanelsMounted: true,
    addPopupControl: { ...popupControl, open: popupOpen },
    canClose: tab => tab.id !== 'draft',
    canRename: tab => tab.id !== 'approved',
    canMoveToNewWindow: tab => tab.id !== 'draft',
    onMoveToNewWindow(tab) { result = 'Move to new window requested for ' + tab.label; refresh(); },
    renderTabAdornment: tab => tab.id === 'review' ? '3 comments' : null,
    onGroupsChange(nextGroups, nextTabs) {
      groups = nextGroups;
      tabs = nextTabs;
      refresh();
    },
    onRequestClose(tab) {
      const index = tabs.findIndex(item => item.id === tab.id);
      const remaining = tabs.filter(item => item.id !== tab.id);
      if (!remaining.length) return;
      tabs = remaining;
      groups = groups.filter(group => group.id !== tab.groupId || tabs.some(item => item.groupId === group.id));
      panels.delete(tab.id);
      if (activeTabId === tab.id) activeTabId = remaining[Math.min(index, remaining.length - 1)].id;
      refresh();
    },
    onReorder(from, to) {
      tabs = moveWorkflowTab(tabs, from, to);
      refresh();
    },
    onActivate(tab) {
      activeTabId = tab.id;
      refresh();
    },
    onRename(tab, title) {
      tabs = tabs.map(item => item.id === tab.id ? { ...item, label: title } : item);
      refresh();
    },
    renderPanel(tab) {
      let panel = panels.get(tab.id);
      if (!panel) {
        panel = createWorkflowPanel(doc, tab.id, tab.label);
        panels.set(tab.id, panel);
      }
      panel.querySelector('h2')!.textContent = tab.label;
      return panel;
    },
  });
  return { settings, result: () => result };
}

type WorkflowTabOptions = Pick<ApplicationTabsSettings,
  'appearance' | 'layout' | 'placement' | 'selectedFirst' | 'selectedRowAtPanel' | 'reorderable' | 'activationMode' |
  'minimumTabCount' | 'keepPanelsMounted' | 'grouping' | 'animatePanels' | 'shouldFocusWrap'>;

export function mount(host: HTMLElement, props: WorkflowTabOptions = {}) {
  const surface = el('div', 'tabs-host');
  host.append(surface);
  const result = el('output', 'value');
  surface.append(result);
  const model = createWorkflowModel(host.ownerDocument, refresh);
  const settings = () => ({ ...model.settings(), ...props });
  const view = createApplicationTabs(surface, settings());
  function refresh() { view.update(settings()); result.textContent = model.result(); }
  return Object.assign(() => view.dispose(), {
    updateOptions(next: WorkflowTabOptions) { props = next; refresh(); },
  });
}
