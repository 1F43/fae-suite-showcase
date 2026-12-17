---
title: Layout tree
description: Describe starting arrangements with tab groups, nested splits, and size ratios.
---
[//]: # "Shows readers how to use compact grid with guidance on build a starting layout, apply the layout in your framework, and inspect or replace the layout."


::example{#grid}

A `BrowserLayout` is a tree of groups and splits. A leaf contains a list of panel IDs and an active tab. A split divides the available space between two children, each of which can be another split or a leaf.

| Node | Layout |
| --- | --- |
| `createDockLeaf(tabs, activeTab, metadata)` | One group of tabs. If no active tab is supplied, the first tab is active. |
| `createDockRow(ratio, first, second)` | Children side by side, with the first on the left. |
| `createDockColumn(ratio, first, second)` | Children stacked, with the first at the top. |

A ratio is a number greater than zero and less than one. It gives the first child its share of the space. Minimum sizes can limit how far the divider actually travels.

## Build a starting layout

This layout places a tabbed editor above output on the left and an inspector on the right. The optional `tabComponents` metadata maps each instance ID to a registered panel definition.

```ts
import { createDockColumn, createDockLeaf, createDockRow } from '@fae-suite/docking';
import type { BrowserLayout, DockGroupData } from '@fae-suite/docking';

const editor = createDockLeaf<string, DockGroupData>(
  ['document', 'notes'],
  'document',
  { tabComponents: { document: 'Editor', notes: 'Editor' } },
);
const output = createDockLeaf<string, DockGroupData>(
  'output',
  'output',
  { tabComponents: { output: 'Output' } },
);
const inspector = createDockLeaf<string, DockGroupData>(
  'inspector',
  'inspector',
  { tabComponents: { inspector: 'Inspector' } },
);

const layout: BrowserLayout = createDockRow(
  0.72,
  createDockColumn(0.68, editor, output),
  inspector,
);
```

## Apply the layout in your framework

Pass the same `layout` tree to workspace creation with definitions registered for `Editor`, `Output`, and `Inspector`. Use unique panel IDs across the tree. Leave out `initialPanels` when supplying `layout`.

```ts tab="TypeScript"
const dock = createDock(host, { panels, layout });
```

```tsx tab="React"
<DockWorkspace components={components} layout={layout} />
```

```vue tab="Vue"
<DockWorkspace :components="components" :layout="layout" />
```

```html tab="Angular"
<dock-workspace [components]="components" [layout]="layout" />
```

```ts tab="Web Components"
import type { DockWorkspaceElement } from '@fae-suite/docking/element';

const workspace = document.createElement('ui-workspace') as DockWorkspaceElement;
workspace.append(
  editorTemplate.cloneNode(true),
  outputTemplate.cloneNode(true),
  inspectorTemplate.cloneNode(true),
);
workspace.options = { layout };
host.append(workspace);
```

## Inspect or replace the layout

Read `dock.layout` to get the current tree. `findDockLeaf(dock.layout, panelId)` locates the group containing a panel. Treat the tree as a snapshot and use workspace methods to make changes. `dock.setLayout(layout)` replaces the arrangement through the normal layout change path so it can participate in history. Pass serialized JSON to `dock.restoreLayout()` when loading a [saved layout](./persistence.md).

## Validate IDs before installing the tree

Start with the editor and output on one side and the inspector on the other. Verify that the active IDs belong to their leaves and that every instance can resolve to a registered component. Apply the saved ratios at the wrapper so the whole tree has a measurable space.

If a split looks like one large pane, check the two child nodes, the ratio, and minimum sizes before adding more nesting.
