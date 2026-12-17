---
title: Paneview
description: Stack resizable sections with independent expand and collapse controls.
---
[//]: # "Shows readers how to use paneview with guidance on create collapsible sections and expand collapse and resize."


::example{#pane}

Paneview stacks sections vertically. Each section has its own header and may be expanded or collapsed independently. Use it for properties, filters, or other tools in a side panel.

## Create collapsible sections

Set `expanded: false` to start a pane collapsed. By default, panes start expanded. Supply titles for the section headers and give the host a definite height that can fit the headers.

Load `@fae-suite/docking/browser.css` once and give the parent a height, for example `24rem`. For TypeScript, add `<div id="layout" style="height: 24rem"></div>` before the script. The Web Components example wraps the DOM factory in your own `<app-paneview></app-paneview>` element.

```ts tab="TypeScript"
import { createPaneview } from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';

const host = document.querySelector<HTMLElement>('#layout')!;
const view = createPaneview(host, [
  {
    id: 'properties',
    title: 'Properties',
    minimumHeight: 80,
    mount(region) { region.textContent = 'Object properties'; },
  },
  {
    id: 'history',
    title: 'History',
    expanded: false,
    mount(region) { region.textContent = 'Recent changes'; },
  },
], { headerHeight: 32, gap: 4 });
```

```tsx tab="React"
import { Paneview } from '@fae-suite/docking/react';

const panes = [
  { id: 'properties', title: 'Properties', minimumHeight: 80 },
  { id: 'history', title: 'History', expanded: false },
];

export function Layout() {
  return <Paneview panes={panes} options={{ headerHeight: 32, gap: 4 }}>
    <section slot="properties">Object properties</section>
    <section slot="history">Recent changes</section>
  </Paneview>;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { Paneview } from '@fae-suite/docking/vue';

const panes = [
  { id: 'properties', title: 'Properties', minimumHeight: 80 },
  { id: 'history', title: 'History', expanded: false },
];
</script>

<template>
  <Paneview :panes="panes" :options="{ headerHeight: 32, gap: 4 }">
    <section slot="properties">Object properties</section>
    <section slot="history">Recent changes</section>
  </Paneview>
</template>
```

```ts tab="Angular"
import { Component } from '@angular/core';
import { Paneview } from '@fae-suite/docking/angular';

@Component({
  selector: 'app-inspector',
  imports: [Paneview],
  template: `
    <ui-paneview [panes]="panes" [options]="options">
      <section slot="properties">Object properties</section>
      <section slot="history">Recent changes</section>
    </ui-paneview>
  `,
})
export class Inspector {
  readonly panes = [
    { id: 'properties', title: 'Properties', minimumHeight: 80 },
    { id: 'history', title: 'History', expanded: false },
  ];
  readonly options = { headerHeight: 32, gap: 4 };
}
```

```ts tab="Web Components"
import { createPaneview } from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';

class PaneviewElement extends HTMLElement {
  private view?: ReturnType<typeof createPaneview>;

  connectedCallback() {
    this.style.cssText = "display: block; height: 24rem";
    const host = this;
    const view = createPaneview(host, [
      {
        id: 'properties',
        title: 'Properties',
        minimumHeight: 80,
        mount(region) { region.textContent = 'Object properties'; },
      },
      {
        id: 'history',
        title: 'History',
        expanded: false,
        mount(region) { region.textContent = 'Recent changes'; },
      },
    ], { headerHeight: 32, gap: 4 });
    this.view = view;
  }

  disconnectedCallback() {
    this.view?.dispose();
    this.view = undefined;
  }
}

customElements.define('app-paneview', PaneviewElement);
```

## Expand, collapse, and resize

Call `view.setExpanded('history', true)` to expand a pane from your application. Users can toggle it from the pane header. Collapsing a section keeps its content mounted. The `minimumHeight` setting constrains expanded panes.

Use `setPaneSize(id, pixels, 'height')` to request a new size. `onLayoutChange()` reports changes to the tree, including a pane's `folded` state. Use `addPane()` and `removePane()` to update the stack and `dispose()` when unmounting the view. Removing a pane runs any cleanup function returned by its `mount()`.

## Fit the collection of headers before sizing bodies

Start with all headers visible and expand the inspector. Check the expanded panel against its minimum height. Collapse it after entering a value and reopen it to check that the content retained its state.

If content has no room when expanded, inspect the available height after headers, gaps and minimums are applied.
