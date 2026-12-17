---
title: Customize a workspace
description: Configure headers, add panel actions, and reserve space for fixed bars.
---
[//]: # "Shows readers how to use customization with guidance on configure the workspace chrome, add a panel from the header, and customize menus and headers."


## Configure the workspace chrome

Pass `appearance` when creating a workspace. These examples assume the panel components and the initial panel list from [workspace setup](./getting-started.md#register-and-place-panels). To change individual settings after mounting, call `dock.setOptions()` with the settings to update.

```ts tab="TypeScript"
const dock = createDock(host, {
  panels,
  initialPanels,
  appearance: { tabPosition: 'top', tabOverflow: 'menu', showMaximize: true, gap: 6 },
});
```

```tsx tab="React"
<DockWorkspace
  components={components}
  initialPanels={initialPanels}
  appearance={{ tabPosition: 'top', tabOverflow: 'menu', showMaximize: true, gap: 6 }}
/>
```

```vue tab="Vue"
<DockWorkspace
  :components="components"
  :initial-panels="initialPanels"
  :appearance="{ tabPosition: 'top', tabOverflow: 'menu', showMaximize: true, gap: 6 }"
/>
```

```html tab="Angular"
<dock-workspace
  [components]="components"
  [initialPanels]="initialPanels"
  [appearance]="{ tabPosition: 'top', tabOverflow: 'menu', showMaximize: true, gap: 6 }"
/>
```

```ts tab="Web Components"
import type { DockWorkspaceElement } from '@fae-suite/docking/element';

const workspace = document.createElement('ui-workspace') as DockWorkspaceElement;
workspace.append(editorTemplate.cloneNode(true), outlineTemplate.cloneNode(true));
workspace.initialPanels = initialPanels;
workspace.options = {
  appearance: { tabPosition: 'top', tabOverflow: 'menu', showMaximize: true, gap: 6 },
};
host.append(workspace);
```

Use `allowDrag` and `allowResize` to control pointer interaction across the workspace. Use `setGroupConstraints(panelId, constraints)` to set width and height limits on one group. `setGroupLocked(panelId, 'no-drop-target')` keeps a group available to move while excluding it as a drop target.

## Add a panel from the header

Set `appearance.showAddButton` to display an Add button and provide `onAddTab` to open your picker. The callback receives a reference panel, the workspace API, and the location of the trigger. Open your application's menu at `anchor.element` or use its `x` and `y` coordinates. Once the user chooses a type, call `addPanel()` with a unique ID and a position relative to the reference panel.

`showCollapseButton` controls the collapse button independently. `showAddMenuItem` controls the Add entry in the context menu. If you leave out `onAddTab`, the built-in Add action duplicates the reference panel.

## Customize menus and headers

- Use workspace `contextMenu(context, items)` to add or filter menu commands. Return `false` to suppress the menu. The context includes the panel ID, anchor, and whether the menu came from a tab, header, floating group, dialog, flyout, or bar.
- Use `groupActions(group, dock)` to add controls shared by a group.
- Use `mountHeader` on a TypeScript panel definition, or `headers` in a framework workspace, for controls that belong to a particular component instance.
- Use `locale` and `messages` for built-in labels. Call `dock.setLocale(locale, messages)` to update an existing workspace.

## Add a fixed bar

Use `fixedBars` for a toolbar or status area that belongs above or below the docking surface. The bar's component must be registered, and its instance ID must be distinct from panel IDs.

```ts
import type { DockFixedBar } from '@fae-suite/docking';

const fixedBars: DockFixedBar[] = [
  { id: 'tools', component: 'Toolbar', edge: 'top', height: 40, closable: false },
  { id: 'status', component: 'Status', edge: 'bottom', height: 24, persist: true },
];
```

Pass `fixedBars` when mounting the workspace. Use `setFixedBarVisible(id, visible)` to show or hide a closable bar. Set `collapsible: true` to use `setFixedBarFolded(id, folded)`. With `persist: true`, the bar's hidden and folded state is recorded in saved layouts.

## Keep custom actions tied to the active panel

Use a header action for a command that applies to the selected document and a fixed bar for workspace-wide navigation. Open two tabs and verify a custom header command receives the active panel after switching.

If actions or tab text clip, check reserved bar space and available tab width before choosing a smaller hit area.
