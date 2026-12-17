---
title: Create a workspace
description: Install Docking, register two panel types, and create a resizable workspace.
---
[//]: # "Shows readers how to use getting started with guidance on install the package, register and place panels, and use the workspace API."


## Install the package

```sh
npm install @fae-suite/docking
```

Import the browser stylesheet and give the workspace a definite height. For Angular, add `@fae-suite/docking/browser.css` to the app's global styles. If the workspace is inside a flex or grid layout, allow it to shrink with `min-width: 0` and `min-height: 0` as needed.

In the TypeScript example, mount into this element.

```html
<div id="workspace" style="height: var(--dock-workspace-height)"></div>
```

## Register and place panels

A panel definition describes how to mount a type of content. Each entry in `initialPanels` creates one instance of a registered type. Give each instance a unique `id` and use `component` to select its definition. If you omit `component`, Docking uses the panel ID as the component key.

Choose your framework below. Each example puts the outline to the right of the editor.

```ts tab="TypeScript"
import { createDock } from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';

const dock = createDock(document.querySelector<HTMLElement>('#workspace')!, {
  panels: {
    Editor: {
      title: 'Editor',
      mount(host) {
        const input = host.ownerDocument.createElement('textarea');
        input.setAttribute('aria-label', 'Document text');
        host.append(input);
      },
    },
    Outline: {
      title: 'Outline',
      mount(host) {
        host.textContent = 'Document outline';
      },
    },
  },
  initialPanels: [
    { id: 'editor', component: 'Editor' },
    {
      id: 'outline',
      component: 'Outline',
      position: { referencePanel: 'editor', direction: 'right' },
    },
  ],
});
```

```tsx tab="React"
import { DockWorkspace } from '@fae-suite/docking/react';
import type { DockPanelOptions } from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';

function Editor() {
  return <textarea aria-label="Document text" />;
}

function Outline() {
  return <p>Document outline</p>;
}

const panels: DockPanelOptions[] = [
  { id: 'editor', component: 'Editor' },
  { id: 'outline', component: 'Outline',
    position: { referencePanel: 'editor', direction: 'right' } },
];

export function Workspace() {
  return (
    <div style={{ height: 'var(--dock-workspace-height)' }}>
      <DockWorkspace components={{ Editor, Outline }} initialPanels={panels} />
    </div>
  );
}
```

```vue tab="Vue"
<script setup lang="ts">
import { DockWorkspace } from '@fae-suite/docking/vue';
import type { DockPanelOptions } from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';
import { h } from 'vue';

const Editor = () => h('textarea', { 'aria-label': 'Document text' });
const Outline = () => h('p', 'Document outline');

const components = { Editor, Outline };
const panels: DockPanelOptions[] = [
  { id: 'editor', component: 'Editor' },
  { id: 'outline', component: 'Outline',
    position: { referencePanel: 'editor', direction: 'right' } },
];
</script>

<template>
  <div style="height: var(--dock-workspace-height)">
    <DockWorkspace :components="components" :initial-panels="panels" />
  </div>
</template>
```

```ts tab="Angular"
import { Component } from '@angular/core';
import { DockWorkspace } from '@fae-suite/docking/angular';
import type { DockPanelOptions } from '@fae-suite/docking';

@Component({ standalone: true, template: '<textarea aria-label="Document text"></textarea>' })
class Editor {}

@Component({ standalone: true, template: '<p>Document outline</p>' })
class Outline {}

@Component({
  selector: 'app-workspace',
  imports: [DockWorkspace],
  template: `
    <div style="height: var(--dock-workspace-height)">
      <dock-workspace [components]="components" [initialPanels]="panels" />
    </div>
  `,
})
export class Workspace {
  readonly components = { Editor, Outline };
  readonly panels: DockPanelOptions[] = [
    { id: 'editor', component: 'Editor' },
    { id: 'outline', component: 'Outline',
      position: { referencePanel: 'editor', direction: 'right' } },
  ];
}
```

```html tab="Web Components"
<div id="workspace-host"></div>

<template id="workspace-template">
  <ui-workspace style="display: block; height: var(--dock-workspace-height)">
    <template data-panel="Editor" data-title="Editor">
      <textarea aria-label="Document text"></textarea>
    </template>
    <template data-panel="Outline" data-title="Outline">
      <p>Document outline</p>
    </template>
  </ui-workspace>
</template>

<script type="module">
  import '@fae-suite/docking/element';
  import '@fae-suite/docking/browser.css';

  const workspace = document.importNode(
    document.querySelector('#workspace-template').content, true,
  ).firstElementChild;

  workspace.initialPanels = [
    { id: 'editor', component: 'Editor' },
    { id: 'outline', component: 'Outline',
      position: { referencePanel: 'editor', direction: 'right' } },
  ];

  document.querySelector('#workspace-host').append(workspace);
</script>
```

The editor opens first. The outline splits its area to the right. Change that direction to `center` to open the outline as a tab beside the editor. `initialPanels` runs in array order, so a position can reference a panel listed earlier.

## Use the workspace API

The commands below work with the same `BrowserDock` object in each framework. Use the [ready callback for your adapter](./frameworks.md#get-the-workspace-api) to obtain it. To add a second editor instance, reuse the component key and give it a fresh ID.

```ts
dock.addPanel({
  id: 'editor-notes',
  component: 'Editor',
  title: 'Notes',
  position: { referencePanel: 'editor', direction: 'center' },
});
```

Call `dock.dispose()` when your application removes a workspace it created with `createDock`. The [framework adapters](./frameworks.md) manage disposal when their workspace component unmounts.

Read [Layout tree](./compact-grid.md) for more control over the starting arrangement, or [Panel lifecycle](./panel-api.md) if a panel needs to clean up subscriptions, timers, or observers.

## Verify the starter workspace

Drag the divider, open the second tab, and close a panel. In the source example, compare the panel instance IDs with their registered definitions so you can add a second instance of the same type.

If the header is visible but the panel is empty, check its component registration and the host's height. Dispose the workspace before removing its host.
