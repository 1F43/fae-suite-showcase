---
title: Splitview
description: Place resizable panes along a single row or column.
---
[//]: # "Shows readers how to use splitview with guidance on create and resize a splitview, change the pane list, and choose the main axis and size bounds."


::example{#split}

Splitview starts with a series of panes along one axis. Use it for a sidebar and editor, or for a row of inspectors where users need a resize divider.

## Create and resize a Splitview

Import the browser stylesheet and give the host a definite height. Each pane needs a unique ID. In TypeScript, render into the region passed to `mount()`. In a framework component, use a child with a matching `slot`.

Load `@fae-suite/docking/browser.css` once and give the parent a height, for example `24rem`. For TypeScript, add `<div id="layout" style="height: 24rem"></div>` before the script. The Web Components example wraps the DOM factory in your own `<app-splitview></app-splitview>` element.

```ts tab="TypeScript"
import { createSplitview } from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';

const host = document.querySelector<HTMLElement>('#layout')!;
const view = createSplitview(host, [
  {
    id: 'navigator',
    title: 'Navigator',
    minimumWidth: 160,
    mount(region) { region.textContent = 'Project files'; },
  },
  {
    id: 'editor',
    title: 'Editor',
    minimumWidth: 280,
    mount(region) { region.textContent = 'Document content'; },
  },
], { direction: 'row', gap: 4 });

view.setPaneSize('navigator', 220, 'width');
```

```tsx tab="React"
import { Splitview } from '@fae-suite/docking/react';

const panes = [
  { id: 'navigator', minimumWidth: 160 },
  { id: 'editor', minimumWidth: 280 },
];

export function Layout() {
  return <Splitview panes={panes} direction="row">
    <section slot="navigator">Project files</section>
    <section slot="editor">Document content</section>
  </Splitview>;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { Splitview } from '@fae-suite/docking/vue';

const panes = [
  { id: 'navigator', minimumWidth: 160 },
  { id: 'editor', minimumWidth: 280 },
];
</script>

<template>
  <Splitview :panes="panes" direction="row">
    <section slot="navigator">Project files</section>
    <section slot="editor">Document content</section>
  </Splitview>
</template>
```

```ts tab="Angular"
import { Component } from '@angular/core';
import { Splitview } from '@fae-suite/docking/angular';

@Component({
  selector: 'app-editor-layout',
  imports: [Splitview],
  template: `
    <ui-splitview [panes]="panes" direction="row">
      <section slot="navigator">Project files</section>
      <section slot="editor">Document content</section>
    </ui-splitview>
  `,
})
export class EditorLayout {
  readonly panes = [
    { id: 'navigator', minimumWidth: 160 },
    { id: 'editor', minimumWidth: 280 },
  ];
}
```

```ts tab="Web Components"
import { createSplitview } from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';

class SplitviewElement extends HTMLElement {
  private view?: ReturnType<typeof createSplitview>;

  connectedCallback() {
    this.style.cssText = "display: block; height: 24rem";
    const host = this;
    const view = createSplitview(host, [
      {
        id: 'navigator',
        title: 'Navigator',
        minimumWidth: 160,
        mount(region) { region.textContent = 'Project files'; },
      },
      {
        id: 'editor',
        title: 'Editor',
        minimumWidth: 280,
        mount(region) { region.textContent = 'Document content'; },
      },
    ], { direction: 'row', gap: 4 });

    view.setPaneSize('navigator', 220, 'width');
    this.view = view;
  }

  disconnectedCallback() {
    this.view?.dispose();
    this.view = undefined;
  }
}

customElements.define('app-splitview', SplitviewElement);
```

`row` is the default and places panes left to right. Choose `column` for top-to-bottom panes and use `minimumHeight` and `setPaneSize(id, pixels, 'height')`. A requested size is limited by the space available and the minimum sizes of neighboring panes.

## Change the pane list

Use `addPane(pane, { reference, side })` to insert a pane alongside an existing ID. For a one-axis layout, choose sides on the same axis as the split. Without an explicit position, Splitview appends to the right or bottom based on its starting direction. Use `removePane(id)` to remove a pane.

Read `view.layout` to inspect ratios or use `view.onLayoutChange(handler)` to subscribe to changes. `setLayout(layout)` replaces the arrangement and must contain each registered pane once. A pane's `mount()` may return a cleanup function that runs on removal or disposal. Call `view.dispose()` when removing the view.

Use [Gridview](./gridview.md) for a specified arrangement of nested rows and columns.

## Choose the main axis and size bounds

Use a row for side-by-side panes or a column for vertical panes. Give the host a definite size along that axis and set bounds that allow enough space for every child.

When a resize appears blocked, check the adjacent panes' limits and whether the host can fit the requested minimums.
