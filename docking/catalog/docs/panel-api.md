---
title: Panel lifecycle
description: Mount panel content, manage its lifetime, and access per-instance state.
---
[//]: # "Shows how to mount panel content, manage its lifetime, and access per-instance state."


## Mount and clean up content

`DockPanelDefinition.mount(host, id, dock)` receives the body element, the instance ID, and the workspace API. Create the panel inside `host`. Return a `DockPanelContent` object to clean up resources or respond to changes after mounting.

```ts
import type { DockPanelDefinition } from '@fae-suite/docking';

const Summary: DockPanelDefinition = {
  title: 'Summary',
  minimumWidth: 200,
  mount(host, id, dock) {
    const summary = host.ownerDocument.createElement('p');
    host.append(summary);

    function render(data: unknown) {
      summary.textContent = typeof data === 'string' ? data : 'No summary yet';
    }

    render(dock.getPanelData(id));

    return {
      dataChanged: render,
      dispose() { summary.remove(); },
    };
  },
};
```

| Property | Type | Description |
| --- | --- | --- |
| `title` | `string` | Default display title. An instance supplied with `DockPanelOptions.title` can override it. |
| `minimumWidth` | `number` | Minimum panel body width. |
| `minimumHeight` | `number` | Minimum panel body height. |
| `mountHeader` | `(host: HTMLElement, panelId: string, dock: BrowserDock) => void \| (() => void)` | Mount custom header controls. Return a cleanup function when needed. |
| `tabLabel` | `(document: Document) => HTMLElement` | Create a custom tab label in the supplied document. |
| `canClose` | `(panelId: string) => boolean` | Return `false` to block closing. |
| `capabilities` | `Partial<Record<DockOperation, boolean>>` | Allow or disallow `dock`, `float`, `autoHide`, and `maximize` for a panel. |
| `allowNativePopout` | `boolean` | Indicate that mounted content can move to another document. See [Pop-out windows](./windows.md). |

## Control inactive and closed panels

| Property | Type | Description |
| --- | --- | --- |
| `lazyMount` | `boolean` | Set to `true` to delay the first mount until the panel becomes visible. |
| `renderer` | `'always' \| 'onlyWhenVisible'` | The default `always` keeps hidden panels attached. Use `onlyWhenVisible` to park hidden content outside the visible pane. |
| `closeBehavior` | `'dispose' \| 'retain'` | The default `dispose` releases the panel on close. Use `retain` to allow `reopen()` during this session. |

Use `visibilityChanged(visible)` in the object returned by `mount()` to pause work like a chart redraw or animation while the panel is hidden. Use `dispose()` for final cleanup of listeners, observers, or timers.

## Work with a panel handle

Get a `DockPanelHandle` through `dock.getPanelHandle(id)` or from the [framework panel context](./frameworks.md#access-the-workspace-from-a-panel).

This example displays a string stored in panel data. The framework variants release their subscriptions when the panel component unmounts.

```ts tab="TypeScript"
const panel = dock.getPanelHandle('summary');
const render = (data: unknown) => {
  label.textContent = typeof data === 'string' ? data : 'No summary yet';
};

render(panel.data);
const stop = panel.onDataChange(render);
```

```tsx tab="React"
import { useEffect, useState } from 'react';
import { useDockPanel } from '@fae-suite/docking/react';

export function Summary() {
  const panel = useDockPanel();
  const [summary, setSummary] = useState('');

  useEffect(() => {
    const render = (data: unknown) => setSummary(typeof data === 'string' ? data : 'No summary yet');
    render(panel.data);
    return panel.onDataChange(render);
  }, [panel]);

  return <p>{summary}</p>;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { onUnmounted, ref } from 'vue';
import { useDockPanel } from '@fae-suite/docking/vue';

const panel = useDockPanel();
const summary = ref('');
function render(data: unknown) {
  summary.value = typeof data === 'string' ? data : 'No summary yet';
}

render(panel.data);
onUnmounted(panel.onDataChange(render));
</script>

<template><p>{{ summary }}</p></template>
```

```ts tab="Angular"
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { useDockPanel } from '@fae-suite/docking/angular';

@Component({ selector: 'app-summary', template: '<p>{{ summary() }}</p>' })
export class Summary {
  readonly summary = signal('');

  constructor() {
    const panel = useDockPanel();
    const render = (data: unknown) =>
      this.summary.set(typeof data === 'string' ? data : 'No summary yet');
    render(panel.data);
    inject(DestroyRef).onDestroy(panel.onDataChange(render));
  }
}
```

```ts tab="Web Components"
import type { DockWorkspaceElement } from '@fae-suite/docking/element';

const workspace = document.querySelector<DockWorkspaceElement>('ui-workspace')!;
const label = document.querySelector<HTMLElement>('#summary')!;

function bindSummary() {
  const panel = workspace.api!.getPanelHandle('summary');
  const render = (data: unknown) => {
    label.textContent = typeof data === 'string' ? data : 'No summary yet';
  };
  render(panel.data);
  return panel.onDataChange(render);
}
```

In TypeScript and Web Components, call the returned unsubscribe function when your application removes the observer.

- `id`, `title`, `data`, and `location` describe the current instance.
- `rename(title)`, `setData(data)`, and `focus()` act on the instance.
- `onTitleChange(handler)` and `onDataChange(handler)` return unsubscribe functions.
- `view` exposes width, height, visibility, and the window that owns the panel. Use `observe(handler)` to receive changes and call the returned function when observation should stop.
- `contribute(options)` adds menu commands, a header control, or a close-blocking reason for this instance. Call the returned function to remove that contribution.

Use `setData()` with a new value when changing panel data. Keep data JSON-serializable if it should survive a [layout save](./persistence.md), and use a stable document or record ID to look up application data.

## Separate mount resources from saved panel data

Use the per-instance API to read panel state and put new values back when users change it. Treat listeners, observers, editors, and chart instances as resources owned by the mounted view.

Close and reopen the panel during development. It should restore only the state you saved, and the previous panel's listeners should stop firing.
