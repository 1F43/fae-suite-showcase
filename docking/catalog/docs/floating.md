---
title: Floating panels
description: Float, position, and dock panels and groups within a workspace.
---
[//]: # "Shows readers how to use floating with guidance on float an existing panel or group, control floating behavior, and return panels to the docked layout."


::example{#floating}

A floating group is drawn above the docked layout inside the workspace. Users can move or resize the group, and it can contain tabs or multiple split panes. For a window that moves outside the browser tab, use a [pop-out window](./windows.md).

## Float an existing panel or group

Use a dock instance from the [ready callback](./frameworks.md#get-the-workspace-api).

```ts tab="TypeScript"
dock.floatPanel('inspector', { x: 32, y: 48, width: 360, height: 300 });
dock.floatGroup('editor', { x: 160, y: 80, width: 560, height: 420 });
```

```tsx tab="React"
<button type="button" onClick={() => dock.floatPanel('inspector')}>
  Float inspector
</button>
```

```vue tab="Vue"
<button type="button" @click="dock.floatPanel('inspector')">
  Float inspector
</button>
```

```html tab="Angular"
<button type="button" (click)="dock.floatPanel('inspector')">
  Float inspector
</button>
```

```ts tab="Web Components"
import type { DockWorkspaceElement } from '@fae-suite/docking/element';

const workspace = document.querySelector<DockWorkspaceElement>('ui-workspace')!;
document.querySelector('#float-inspector')?.addEventListener('click', () => {
  workspace.api?.floatPanel('inspector');
});
```

Bounds are in CSS pixels relative to the workspace. Omit them to use the existing or default floating size. `floatGroup()` uses a member panel ID to identify the group.

To add a panel inside a floating group, use the floating panel as the position reference. A `center` position adds a tab to its pane. An edge position splits the pane.

```ts
dock.addPanel({
  id: 'floating-notes',
  component: 'Editor',
  title: 'Notes',
  position: { referencePanel: 'editor', direction: 'right' },
});
```

## Control floating behavior

| Property | Type | Description |
| --- | --- | --- |
| `defaultPanelPlacement` | `'docked' \| 'floating'` | Set to `floating` to float programmatically added panels when no position is supplied. |
| `autoFloatOnDrag` | `boolean` | Lets dragging a panel out of its current area create a floating panel when there is no dock target. |
| `allowFloatingOverflow` | `boolean` | Allows floating groups to extend beyond the workspace bounds. |
| `snapFloatingGroups` | `boolean` | Snaps floating groups to nearby edges while moving. |

Set `capabilities.float` to `false` on a panel definition to keep instances of that component docked. Check a panel's current placement with `dock.getPanelLocation(id)`.

## Return panels to the docked layout

Use `dock.dockPanel(id)` for one panel. Use `dock.dockGroup(id)` to return the floating group, including its split layout when present. To place a group beside a specific docked panel, use `dock.moveGroup(id, target, side)`.

## Check the return path to the workspace

Float one group and move it away from its source pane. Verify it can still be reached, resized, and docked. Keep its panel ID stable so its content and saved state remain associated through the move.

If a floating group appears outside the visible workspace, compare its position with the current host bounds and account for sizes saved on a larger display.
