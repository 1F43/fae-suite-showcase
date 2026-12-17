---
title: Save and restore layouts
description: Persist workspace arrangement and panel data and handle changes between sessions.
---
[//]: # "Shows readers how to use persistence with guidance on save and restore a snapshot, keep layout history, and restore pop out windows."


`dock.saveLayout()` returns a versioned JSON string. It records panel IDs, component keys, tabs, docked and floating positions, and serializable data set through `addPanel()` or `setPanelData()`. Store the contents of documents and other application records separately, and keep their stable identifiers in panel data.

## Save and restore a snapshot

Register your panel types before restoring a layout. Keep component keys stable across releases so previously saved panels can be resolved. The TypeScript tab defines the shared save and restore functions. The other tabs connect them to buttons once the workspace [reports that it is ready](./frameworks.md#get-the-workspace-api).

```ts tab="TypeScript"
import type { BrowserDock } from '@fae-suite/docking';

const layoutKey = 'report-workspace:v1';

export function saveWorkspace(dock: BrowserDock) {
  localStorage.setItem(layoutKey, dock.saveLayout());
}

export function restoreWorkspace(dock: BrowserDock) {
  const snapshot = localStorage.getItem(layoutKey);
  if (snapshot === null) return;

  try {
    dock.restoreLayout(snapshot, { unavailablePanels: 'skip' });
  } catch (error) {
    console.error('Unable to restore the saved workspace', error);
  }
}
```

```tsx tab="React"
import { saveWorkspace, restoreWorkspace } from './workspace-storage';

<>
  <button type="button" onClick={() => saveWorkspace(dock)}>Save layout</button>
  <button type="button" onClick={() => restoreWorkspace(dock)}>Restore layout</button>
</>
```

```vue tab="Vue"
<script setup lang="ts">
import type { BrowserDock } from '@fae-suite/docking';
import { saveWorkspace, restoreWorkspace } from './workspace-storage';

defineProps<{ dock: BrowserDock }>();
</script>

<template>
  <button type="button" @click="saveWorkspace(dock)">Save layout</button>
  <button type="button" @click="restoreWorkspace(dock)">Restore layout</button>
</template>
```

```ts tab="Angular"
import { Component, input } from '@angular/core';
import type { BrowserDock } from '@fae-suite/docking';
import { saveWorkspace, restoreWorkspace } from './workspace-storage';

@Component({
  selector: 'app-layout-storage',
  template: `
    <button type="button" (click)="saveWorkspace(dock())">Save layout</button>
    <button type="button" (click)="restoreWorkspace(dock())">Restore layout</button>
  `,
})
export class LayoutStorage {
  readonly dock = input.required<BrowserDock>();
  readonly saveWorkspace = saveWorkspace;
  readonly restoreWorkspace = restoreWorkspace;
}
```

```ts tab="Web Components"
import type { DockWorkspaceElement } from '@fae-suite/docking/element';
import { saveWorkspace, restoreWorkspace } from './workspace-storage';

const workspace = document.querySelector<DockWorkspaceElement>('ui-workspace')!;
document.querySelector('#save-layout')?.addEventListener('click', () => {
  if (workspace.api) saveWorkspace(workspace.api);
});
document.querySelector('#restore-layout')?.addEventListener('click', () => {
  if (workspace.api) restoreWorkspace(workspace.api);
});
```

This example uses browser storage for one device. Catch restore errors so a malformed or incompatible snapshot leaves users with a working default layout.

| Property | Type | Description |
| --- | --- | --- |
| `existingPanels` | `'close' \| 'keep'` | The default `close` closes open panels absent from the snapshot. Use `keep` to retain them. |
| `unavailablePanels` | `'configured' \| 'skip'` | The default `configured` uses the workspace’s missing-component policy. With a registered component map, `skip` omits unavailable panels. |

## Keep layout history

Use `undo()` and `redo()` to step through changes in the current workspace session. Use `canUndo` and `canRedo` to enable history buttons. Use `setLayout(defaultLayout)` for a Reset command that should participate in history. Store a separate snapshot when the arrangement must survive a reload.

For a layout driven by external state, `syncLayout(layout)` applies an accepted replacement without recording it in history or calling `onLayoutChange`. An applied replacement clears the previous history. Use this for controlled updates and `setLayout()` for ordinary layout commands.

## Restore pop-out windows

Save with `saveLayout({ includePopouts: true })` to record native window placement. Restore with `restoreLayout(snapshot, { restorePopouts: true })` to try reopening those windows. Call restore in a user gesture and account for the browser's popup policy. If a window cannot open, its group remains in the workspace layout. See [Pop-out windows](./windows.md).

## Test a saved layout from an earlier version

Open a previously saved layout after renaming or removing one panel type. Decide how your app maps older IDs and supply a fresh layout when a record is unusable. Keep arbitrary panel state separate from the arrangement when they have different lifetimes.

If restore succeeds but a panel is blank, verify that its saved definition still exists and that any panel state uses the expected format.
