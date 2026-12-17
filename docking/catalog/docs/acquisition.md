---
title: Dock and auto-hide
description: Move panels into splits or tab groups, or open them on demand from edge rails.
---
[//]: # "Shows readers how to use acquisition with guidance on move a panel or group, auto hide tools, and restrict moves."


::example{#acquisition}

## Move a panel or group

To move a panel relative to an existing one, pass both instance IDs and a direction. An edge direction creates a split beside the target. `center` joins its tab strip. Pass `before` as a fourth argument to place the moved tab before another tab in the destination.

Use the workspace API from the [ready callback](./frameworks.md#get-the-workspace-api) to connect these commands to a control in your app.

```ts tab="TypeScript"
dock.move('outline', 'editor', 'left');
dock.move('notes', 'editor', 'center', 'editor');
```

```tsx tab="React"
<button type="button" onClick={() => dock.move('outline', 'editor', 'left')}>
  Dock outline left
</button>
```

```vue tab="Vue"
<button type="button" @click="dock.move('outline', 'editor', 'left')">
  Dock outline left
</button>
```

```html tab="Angular"
<button type="button" (click)="dock.move('outline', 'editor', 'left')">
  Dock outline left
</button>
```

```ts tab="Web Components"
import type { DockWorkspaceElement } from '@fae-suite/docking/element';

const workspace = document.querySelector<DockWorkspaceElement>('ui-workspace')!;
document.querySelector('#dock-outline')?.addEventListener('click', () => {
  workspace.api?.move('outline', 'editor', 'left');
});
```

Use `dock.moveGroup(sourcePanel, targetPanel, direction)` when all the source group's panels should move together. Use `dock.dockToEdge(panelId, edge)` to place one panel at an outer edge of the workspace, independent of a target panel.

## Auto-hide tools

An auto-hidden panel appears on an edge rail without taking up space in the main docked layout. Users open the panel as a flyout by selecting its rail tab. Pass any group's member to `autoHideGroup()` to put the group on the rail together.

```ts
dock.autoHide('outline', 'left');
dock.autoHideGroup('console', 'bottom');

dock.openFlyout('outline');
dock.closeFlyout();
```

All four edges are supported. If you omit the edge, Docking chooses one based on the current split. `openFlyout()` returns whether the panel opened. Read `getOpenFlyout()` to find the current flyout's panel ID.

`dock.dockPanel(id)` returns one panel to the docked layout. For a panel auto-hidden with an explicit edge, it docks at that edge. `dock.dockGroup(id)` returns the group.

## Restrict moves

Set a panel definition's `capabilities` to disable operations such as `autoHide` for a specific component. Use the workspace's `canDrop(sourceId, target, wholeGroup)` option to enforce placement rules based on the destination. For a toolbar or status area that always belongs at the top or bottom, use a [fixed bar](./customization.md#add-a-fixed-bar).

## Choose where a panel opens

Put a tool in a tab group when it belongs alongside an existing document. Use an edge split when both tools need to remain visible, and an edge rail for a panel readers open briefly.

If the drop result differs from the preview, check the target group ID and which edge the pointer is over. Retest a drop with the source and target panels having different minimum sizes.
