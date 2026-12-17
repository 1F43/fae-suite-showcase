---
title: Tabs and tab groups
description: Select, rename, pin, and organize tabs within a pane.
---
[//]: # "Shows readers how to use tabs with guidance on organize related tabs and handle crowded tab strips."


Each pane has an active tab. Use the panel ID to select or rename it. A title is a display label and can change while the ID stays stable.

Use the dock instance provided by the [ready callback](./frameworks.md#get-the-workspace-api).

```ts tab="TypeScript"
dock.activate('document');
dock.rename('document', 'Quarterly report');
dock.pin('document', true);
dock.setHeaderPosition('document', 'bottom');
```

```tsx tab="React"
<button type="button" onClick={() => dock.activate('document')}>
  Select report tab
</button>
```

```vue tab="Vue"
<button type="button" @click="dock.activate('document')">
  Select report tab
</button>
```

```html tab="Angular"
<button type="button" (click)="dock.activate('document')">
  Select report tab
</button>
```

```ts tab="Web Components"
import type { DockWorkspaceElement } from '@fae-suite/docking/element';

const workspace = document.querySelector<DockWorkspaceElement>('ui-workspace')!;
document.querySelector('#select-report-tab')?.addEventListener('click', () => {
  workspace.api?.activate('document');
});
```

`pin(id, true)` pins a tab in its tab strip. To hide a pane at a workspace edge or return it from the edge, use the [auto-hide commands](./acquisition.md). `setHeaderPosition()` sets the header side for the whole group containing the reference panel. Omit the side to fall back to the workspace's `appearance.tabPosition`.

## Organize related tabs

A named tab group collects tabs already in the same pane. For example, collect `notes` and `scratch` under a Research tab-group label.

```ts
dock.setTabGroup('notes', {
  id: 'research',
  label: 'Research',
  tabs: ['notes', 'scratch'],
  collapsed: false,
});
```

The first argument identifies the pane through one of its panel IDs. Every ID in `tabs` must be a member of that pane and appear only once. To update the label, color, members, or collapsed state, call `setTabGroup()` with the same group ID. Use `moveTabGroup(reference, groupId, index)` to reorder groups by zero-based index and `removeTabGroup(reference, groupId)` to remove the grouping while keeping the tabs.

## Handle crowded tab strips

Set `appearance.tabOverflow` or update it with `dock.setOptions()`.

| Value | Behavior |
| --- | --- |
| `menu` | Puts tabs that do not fit into an overflow menu. |
| `wrap` | Wraps tabs onto additional lines. |
| `scroll` | Keeps the strip on one line and lets it scroll. `showTabScrollButtons` controls the arrow buttons. |

Use `dock.getPanePanelIds(id)` to read the visible pane's tab IDs. A floating group or pop-out can have more than one pane, so its group membership can differ from the tabs in the current pane.

## Verify active, pinned, and renamed state separately

Pin one tab, rename it, and select another. The tab ID should remain stable through both changes. Keep application commands tied to IDs so a new label cannot accidentally redirect them.

If a close command targets an old tab after reordering, inspect whether the handler stored a position rather than the tab's identity.
