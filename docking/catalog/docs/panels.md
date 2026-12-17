---
title: Open and close panels
description: Add panel instances, place them by ID, and decide what happens when they close.
---
[//]: # "Shows how to add panel instances, place them by ID, and decide what happens when they close."


## Open an instance

Use `addPanel()` when opening a document, tool, or other instance from an application command. The `component` selects a registered panel definition. The `id` identifies this particular instance in later commands and saved layouts. You can use the same component for many instances.

The TypeScript tab defines a shared `openDocument` command. The adapter tabs show how to call it with the workspace API from the [ready event](./frameworks.md#get-the-workspace-api).

```ts tab="TypeScript"
import type { BrowserDock } from '@fae-suite/docking';

export function openDocument(dock: BrowserDock) {
  const id = 'document:42';
  if (dock.getPanelLocation(id)) {
    dock.activate(id);
  } else if (!dock.reopen(id)) {
    dock.addPanel({
      id,
      component: 'Editor',
      title: 'Quarterly report',
      data: { documentId: 42 },
      position: { referencePanel: 'editor', direction: 'center' },
    });
  }
  dock.focusPanel(id);
}
```

```tsx tab="React"
import { openDocument } from './open-document';

<button type="button" onClick={() => openDocument(dock)}>Open report</button>
```

```vue tab="Vue"
<script setup lang="ts">
import type { BrowserDock } from '@fae-suite/docking';
import { openDocument } from './open-document';

defineProps<{ dock: BrowserDock }>();
</script>

<template>
  <button type="button" @click="openDocument(dock)">Open report</button>
</template>
```

```ts tab="Angular"
import { Component, input } from '@angular/core';
import type { BrowserDock } from '@fae-suite/docking';
import { openDocument } from './open-document';

@Component({
  selector: 'app-open-report',
  template: '<button type="button" (click)="openDocument(dock())">Open report</button>',
})
export class OpenReport {
  readonly dock = input.required<BrowserDock>();
  readonly openDocument = openDocument;
}
```

```ts tab="Web Components"
import type { DockWorkspaceElement } from '@fae-suite/docking/element';
import { openDocument } from './open-document';

const workspace = document.querySelector<DockWorkspaceElement>('ui-workspace')!;
document.querySelector('#open-report')?.addEventListener('click', () => {
  if (workspace.api) openDocument(workspace.api);
});
```

This example assumes `Editor` is registered and `editor` is open. An explicit position must reference an existing panel. Use `center` for a tab or an edge direction for a new split. A duplicate open ID is an error. `activate()` selects a panel, while `focusPanel()` gives it keyboard focus and returns whether focus succeeded.

## Close or reopen an instance

`dock.close(id)` closes a panel. `dock.closePane(id)` targets the tabs in the visible pane that contains it, and `dock.closeGroup(id)` targets its group. A close can be blocked by the panel's `canClose` guard. Use `onCloseBlocked` to report the result to users.

By default, closing disposes the mounted content. Use `closeBehavior: 'retain'` on a panel definition to keep its live content for reopening, or set the option on the workspace to change the default for its panels.

| Method | Use |
| --- | --- |
| `getClosedPanels()` | List instance IDs retained after closing. |
| `reopen(id)` | Reopen a retained instance. Returns `true` when it succeeds. |
| `forgetClosedPanel(id)` | Release a retained instance that the application no longer needs. |

Retained content lives in the current workspace session. To reopen a document after a reload, store its ID in layout data and load its contents from your application storage. See [Panel lifecycle](./panel-api.md) and [Save and restore layouts](./persistence.md).

## Reopen a document without accidentally duplicating it

Use a stable instance ID for a known document. Before opening another copy, decide whether to activate the existing instance or create a new ID for an independent view.

If two tabs share the wrong state, compare their instance IDs and the definition that creates their view. Reusing a panel type is expected; reusing an instance ID conflates the documents.
