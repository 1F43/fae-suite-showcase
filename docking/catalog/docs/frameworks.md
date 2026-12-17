---
title: Framework integration
description: Get the workspace API, access panel context, and project content into layout components.
---
[//]: # "Shows readers how to use frameworks with guidance on get the workspace API, access the workspace from a panel, and use layout components in a framework."


::example{#quick-start}

Use the [workspace setup examples](./getting-started.md#register-and-place-panels) to mount Docking in TypeScript, React, Vue, Angular, or a custom element. The adapters handle mounting and cleanup. They use the same `BrowserDock` commands and layout format.

## Get the workspace API

Use the instance returned by `createDock()` in TypeScript. In React, Vue, and Angular, use the ready callback or event. The custom element exposes an `api` property after mounting and sends a `ready` event with the API in `event.detail`.

Each example below activates the editor when the workspace is ready. `components` and `panels` are the definitions from the setup guide.

```ts tab="TypeScript"
const dock = createDock(host, { panels, initialPanels });
dock.activate('editor');
```

```tsx tab="React"
<DockWorkspace
  components={components}
  initialPanels={panels}
  onReady={(dock) => dock.activate('editor')}
/>
```

```vue tab="Vue"
<DockWorkspace
  :components="components"
  :initial-panels="panels"
  @ready="dock => dock.activate('editor')"
/>
```

```html tab="Angular"
<dock-workspace
  [components]="components"
  [initialPanels]="panels"
  (ready)="$event.activate('editor')"
/>
```

```ts tab="Web Components"
import type { DockWorkspaceElement } from '@fae-suite/docking/element';

const workspace = document.querySelector<DockWorkspaceElement>('ui-workspace')!;

if (workspace.api) workspace.api.activate('editor');
else workspace.addEventListener('ready', () => workspace.api?.activate('editor'), { once: true });
```

Pass `initialPanels` to seed the workspace or `layout` to supply a layout tree. To listen for changes, pass `onLayoutChange` in React, `@layout-change` in Vue, or `(layoutChange)` in Angular. After obtaining the API, any integration can subscribe with `dock.on('layoutChanged', handler)`.

For `ui-workspace`, set `initialPanels` or `options.layout` before the element connects. With neither property set, the element opens one instance per direct child template and uses its `data-panel` value as the ID. Set `data-title` on the template to provide a display title.

## Access the workspace from a panel

A [panel handle](./panel-api.md) gives a component access to its own ID, title, data, focus, and view state. Call `useDockPanel()` inside a React or Vue panel. In Angular, call it in an injection context, such as a field initializer on the panel component. TypeScript and custom element integrations can get a handle from the workspace by panel ID.

```ts tab="TypeScript"
const panel = dock.getPanelHandle('editor');
panel.rename('Quarterly report');
```

```tsx tab="React"
import { useDockPanel } from '@fae-suite/docking/react';

export function Editor() {
  const panel = useDockPanel();
  return <button onClick={() => panel.rename('Quarterly report')}>Rename</button>;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { useDockPanel } from '@fae-suite/docking/vue';

const panel = useDockPanel();
</script>

<template>
  <button @click="panel.rename('Quarterly report')">Rename</button>
</template>
```

```ts tab="Angular"
import { Component } from '@angular/core';
import { useDockPanel } from '@fae-suite/docking/angular';

@Component({
  selector: 'app-editor',
  template: '<button (click)="panel.rename(\'Quarterly report\')">Rename</button>',
})
export class Editor {
  readonly panel = useDockPanel();
}
```

```ts tab="Web Components"
const panel = workspace.api?.getPanelHandle('editor');
panel?.rename('Quarterly report');
```

## Use layout components in a framework

The layout component guides show how to mount each component in TypeScript, React, Vue, and Angular. Pass pane IDs and slotted children in the framework adapters. In TypeScript, provide a mount function for each pane.

- [Splitview](./splitview.md) takes a direction for a single row or column.
- [Gridview](./gridview.md) takes a region tree of nested rows and columns.
- [Paneview](./paneview.md) takes an initial expanded state for each section.
- [Splitter](./splitter.md) adds a handle to regions your app sizes and also supports a custom element.

## Keep panel context close to the panel

Read panel state from the context or API provided to the panel that owns it. Reuse a definition across several instances to check that different IDs resolve to separate state.

If projected content appears in the wrong pane, compare the expected slot or component keys with the actual IDs. The framework adapter owns its view cleanup, and any subscriptions started by panel content still need their own cleanup.
