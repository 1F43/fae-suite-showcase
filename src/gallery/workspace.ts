/** Defines tabs, keep panels mounted, and render panel for workspace. */

import { createApplicationTabs, createSquareAddButton, type ApplicationTabsSettings } from '@fae-suite/ui';

const topics = [
  { id: 'fields', label: 'Fields', title: 'Form inputs', text: 'Text fields, number inputs, and date pickers support validation and inline error messages.' },
  { id: 'theme', label: 'Theme', title: 'Shared theme tokens', text: 'Colors, spacing, and corner radii come from the same theme across buttons, editors, and dialogs.' },
  { id: 'keys', label: 'Keys', title: 'Keyboard navigation', text: 'Arrow keys move through menus and tabs. Dialogs restore focus to the control that opened them.' },
  { id: 'layout', label: 'Layout', title: 'Resizable layouts', text: 'Split views divide a workspace into panes that can be resized with a pointer or the keyboard.' },
  { id: 'motion', label: 'Motion', title: 'Reduced motion', text: 'Menus, panels, and transitions follow the system motion preference.' },
  { id: 'menus', label: 'Menus', title: 'Grouped actions', text: 'Menus group related commands and can display keyboard shortcuts next to their labels.' },
];

export function mount(host: HTMLElement) {
  host.innerHTML = `<div class="widget">
    <div class="sample-heading"><strong>Application tabs</strong><div data-add></div></div>
    <div data-tabs></div>
  </div>`;

  function createTab(topic: (typeof topics)[number]) {
    const doc = host.ownerDocument;
    const panel = doc.createElement('div');
    panel.className = 'workspace-tab-content';
    const title = doc.createElement('strong');
    const text = doc.createElement('p');
    title.textContent = topic.title;
    text.textContent = topic.text;
    panel.append(title, text);
    return { id: topic.id, label: topic.label, panel };
  }

  const openTabs = topics.slice(0, 4).map(createTab);
  let activeTabId = openTabs[0].id;
  const settings = (): ApplicationTabsSettings<(typeof openTabs)[number]> => ({
    tabs: openTabs, activeTabId, ariaLabel: 'Component topics', minimumTabCount: 1,
    keepPanelsMounted: true,
    onActivate(tab) { activeTabId = tab.id; refresh(); },
    onRename(tab, label) { tab.label = label; refresh(); },
    onRequestClose(tab) {
      const index = openTabs.indexOf(tab);
      openTabs.splice(index, 1);
      if (activeTabId === tab.id) activeTabId = openTabs[Math.min(index, openTabs.length - 1)].id;
      refresh();
    },
    onReorder(source, target) {
      const from = openTabs.findIndex(tab => tab.id === source);
      const to = openTabs.findIndex(tab => tab.id === target);
      openTabs.splice(to, 0, openTabs.splice(from, 1)[0]);
      refresh();
    },
    renderPanel: tab => tab.panel,
  });
  const tabs = createApplicationTabs(host.querySelector('[data-tabs]')!, settings());
  function refresh() {
    tabs.update(settings());
    add.update(addSettings());
  }
  const addSettings = () => ({
    label: 'Open another topic', tooltip: 'Open another topic', disabled: openTabs.length === topics.length,
    onClick() {
      const topic = topics.find(item => !openTabs.some(tab => tab.id === item.id));
      if (!topic) return;
      const tab = createTab(topic);
      openTabs.push(tab);
      activeTabId = tab.id;
      refresh();
      tab.panel.closest<HTMLElement>('[role=tabpanel]')?.focus();
    },
  });
  const add = createSquareAddButton(host.querySelector('[data-add]')!, addSettings());

  return () => {
    add.dispose();
    tabs.dispose();
  };
}
