---
title: Pop-out windows
description: Transfer a live group into a browser window and handle popup restrictions.
---
[//]: # "Shows readers how to use windows with guidance on make a panel portable, open a pop out from a user action, and bring panels back."


::example{#windows}

A pop-out transfers a live panel group into a separate browser window. Use it when users need to move tools to another display. A [floating panel](./floating.md) stays inside the workspace and can serve as a fallback if a new window cannot open.

## Make a panel portable

For a panel registered through `createDock()`, set `allowNativePopout: true` on its definition only when the body and custom header can move to another document. Create DOM nodes using `host.ownerDocument`. For work that depends on the current window, read `host.ownerDocument.defaultView` when handling the action, or observe the panel handle's view state.

Portability is checked for every member of the group. Embedded iframes and other content tied to its original document can prevent the transfer. A panel that has yet to mount because of `lazyMount` can also make the group ineligible. Use `canPopoutPanel(id, component)` to block known incompatible panel types.

## Open a pop-out from a user action

Call `popoutGroup()` directly from a click or keyboard handler so the browser can associate it with the gesture.

These examples use an open panel with ID `editor`. Get the workspace API through the [ready callback or event](./frameworks.md#get-the-workspace-api). Framework panels still need to meet the portability requirements above.

```ts tab="TypeScript"
openWindowButton.addEventListener('click', () => {
  const result = dock.popoutGroup('editor');
  status.textContent = result === 'opened'
    ? 'Editor opened in a separate window.'
    : 'Could not open a separate editor window (' + result + ').';
});
```

```tsx tab="React"
import { useState } from 'react';
import type { BrowserDock } from '@fae-suite/docking';

export function WindowControls({ dock }: { dock: BrowserDock }) {
  const [message, setMessage] = useState('');

  function openWindow() {
    const result = dock.popoutGroup('editor');
    setMessage(result === 'opened' ? 'Editor opened.' : `Could not open editor (${result}).`);
  }

  return (
    <>
      <button type="button" onClick={openWindow}>Open editor in a window</button>
      <output role="status">{message}</output>
    </>
  );
}
```

```vue tab="Vue"
<script setup lang="ts">
import { ref } from 'vue';
import type { BrowserDock } from '@fae-suite/docking';

const props = defineProps<{ dock: BrowserDock }>();
const message = ref('');

function openWindow() {
  const result = props.dock.popoutGroup('editor');
  message.value = result === 'opened' ? 'Editor opened.' : `Could not open editor (${result}).`;
}
</script>

<template>
  <button type="button" @click="openWindow">Open editor in a window</button>
  <output role="status">{{ message }}</output>
</template>
```

```ts tab="Angular"
import { Component, input, signal } from '@angular/core';
import type { BrowserDock } from '@fae-suite/docking';

@Component({
  selector: 'app-window-controls',
  template: `
    <button type="button" (click)="openWindow()">Open editor in a window</button>
    <output role="status">{{ message() }}</output>
  `,
})
export class WindowControls {
  readonly dock = input.required<BrowserDock>();
  readonly message = signal('');

  openWindow() {
    const result = this.dock().popoutGroup('editor');
    this.message.set(result === 'opened' ? 'Editor opened.' : `Could not open editor (${result}).`);
  }
}
```

```ts tab="Web Components"
import type { DockWorkspaceElement } from '@fae-suite/docking/element';

const workspace = document.querySelector<DockWorkspaceElement>('ui-workspace')!;
const button = document.querySelector<HTMLButtonElement>('#open-editor')!;
const status = document.querySelector<HTMLOutputElement>('#window-status')!;

button.addEventListener('click', () => {
  const result = workspace.api?.popoutGroup('editor') ?? 'unavailable';
  status.value = result === 'opened' ? 'Editor opened.' : `Could not open editor (${result}).`;
});
```

| Result | Meaning |
| --- | --- |
| `opened` | A window opened, or the existing pop-out was focused. |
| `blocked` | The browser did not provide a usable child window. |
| `unsafe` | At least one group member could not be moved safely. |
| `unavailable` | No eligible group was available for the panel ID. |

## Bring panels back

Call `returnPopout(panelId)` to bring back the group, or `returnPopoutTab(panelId)` to return one tab. Closing the child window also brings its panels back to the workspace. Use `getPopouts()` to list active windows and their panel IDs. Subscribe to `popoutClosed` or `panelLocationChanged` to keep application controls in sync.

To remember window placement across sessions, opt in when [saving and restoring layouts](./persistence.md#restore-pop-out-windows).

## Handle popup denial as an ordinary outcome

Detach from a user gesture and keep the workspace usable when the browser denies a new window. Try re-docking, then close the detached window and check which panel returns to the parent.

If detaching works locally but fails in an embedded host, check popup permissions and verify that the detach action still runs directly from the click.
