---
title: Gridview
description: Arrange resizable panes in nested rows and columns.
---
[//]: # "Shows readers how to use gridview with guidance on define the regions, change the layout after creation, and test nested resize constraints."


::example{#layout-grid}

Gridview uses nested splits to describe an arrangement in two dimensions. Use it when the panes and their starting positions are known when the screen opens.

## Define the regions

Supply pane definitions and a `GridRegion` tree. A string refers to a pane ID. A split has a `direction`, two child regions, and an optional `ratio` for the first region. The default ratio is `0.5`. Every registered pane must appear exactly once.

Save the shared layout as `editor-layout.ts` next to your view. Each child’s slot name must match one of these IDs.

```ts
import type { GridRegion } from '@fae-suite/docking';

export const panes = [{ id: 'editor' }, { id: 'output' }, { id: 'inspector' }];
export const region: GridRegion = {
  direction: 'row',
  ratio: 0.72,
  first: { direction: 'column', ratio: 0.65, first: 'editor', second: 'output' },
  second: 'inspector',
};
```

Load `@fae-suite/docking/browser.css` once and give the parent a height, for example `24rem`. For TypeScript, add `<div id="layout" style="height: 24rem"></div>` before the script. The Web Components example wraps the DOM factory in your own `<app-gridview></app-gridview>` element.

```ts tab="TypeScript"
import { createGridview, type LayoutPane } from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';
import { region } from './editor-layout';

const host = document.querySelector<HTMLElement>('#layout')!;
function pane(id: string, title: string): LayoutPane {
  return {
    id,
    title,
    mount(region) { region.textContent = title; },
  };
}

const view = createGridview(host, [
  pane('editor', 'Editor'),
  pane('output', 'Output'),
  pane('inspector', 'Inspector'),
], region);
```

```tsx tab="React"
import { Gridview } from '@fae-suite/docking/react';
import { panes, region } from './editor-layout';

export function Layout() {
  return <Gridview panes={panes} region={region}>
    <section slot="editor">Editor</section>
    <section slot="output">Output</section>
    <section slot="inspector">Inspector</section>
  </Gridview>;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { Gridview } from '@fae-suite/docking/vue';
import { panes, region } from './editor-layout';
</script>

<template>
  <Gridview :panes="panes" :region="region">
    <section slot="editor">Editor</section>
    <section slot="output">Output</section>
    <section slot="inspector">Inspector</section>
  </Gridview>
</template>
```

```ts tab="Angular"
import { Component } from '@angular/core';
import { Gridview } from '@fae-suite/docking/angular';
import { panes, region } from './editor-layout';

@Component({
  selector: 'app-editor-layout',
  imports: [Gridview],
  template: `
    <ui-gridview [panes]="panes" [region]="region">
      <section slot="editor">Editor</section>
      <section slot="output">Output</section>
      <section slot="inspector">Inspector</section>
    </ui-gridview>
  `,
})
export class EditorLayout {
  readonly panes = panes;
  readonly region = region;
}
```

```ts tab="Web Components"
import { createGridview, type LayoutPane } from '@fae-suite/docking';
import '@fae-suite/docking/browser.css';
import { region } from './editor-layout';

class GridviewElement extends HTMLElement {
  private view?: ReturnType<typeof createGridview>;

  connectedCallback() {
    this.style.cssText = "display: block; height: 24rem";
    const host = this;
    function pane(id: string, title: string): LayoutPane {
      return {
        id,
        title,
        mount(region) { region.textContent = title; },
      };
    }

    this.view = createGridview(host, [
      pane('editor', 'Editor'),
      pane('output', 'Output'),
      pane('inspector', 'Inspector'),
    ], region);
  }

  disconnectedCallback() {
    this.view?.dispose();
    this.view = undefined;
  }
}

customElements.define('app-gridview', GridviewElement);
```

A row divides width. A column divides height. In this example, the inspector takes the right side while the left side stacks the editor above output. Import the browser stylesheet and mount into an element that has room on both axes.

## Change the layout after creation

Use `setPaneSize(id, pixels, 'width' | 'height')` to resize a measured pane along a particular axis. Use `addPane(pane, { reference, side })` and `removePane(id)` to change the set of panes. `layout` and `onLayoutChange()` expose the current tree, and `setLayout()` applies a tree for the currently registered panes. Call `dispose()` to unmount the view.

If users need to drag panes into tabs, auto-hide them, or float them, use a [DockWorkspace](./getting-started.md).

## Test nested resize constraints

Start with two horizontal children, then split one vertically. Drag both dividers and observe that each changes only the intended part of the grid. Add minimum sizes before making the layout available to users.

If one divider barely moves, compare the sum of the child minimum sizes with the measured parent extent.
