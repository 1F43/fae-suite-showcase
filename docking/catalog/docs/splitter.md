---
title: Splitter
description: Add a resize handle to two regions whose sizing is owned by your application.
---
[//]: # "Shows how to add a resize handle to two regions whose sizing is owned by your application."


Use a standalone Splitter when you already have two regions and need a handle between them. Your application measures the available space and applies each new ratio. Use [Splitview](./splitview.md) when the component should create and size the pane layout.

## Resize two columns

A `vertical` separator adjusts widths. A `horizontal` separator adjusts heights. The two panes below share the row width left over after the handle is measured. Save this helper as `splitter-options.ts`. It limits each pane to at least 20% of the available space.

```ts
import type { StandaloneSplitterOptions } from '@fae-suite/docking';
import '@fae-suite/docking/splitter.css';

export function options(ratio: number, onRatioChange: (next: number) => void,
  measure: () => number): StandaloneSplitterOptions {
  return {
    direction: 'vertical', ratio, minRatio: 0.2, maxRatio: 0.8,
    label: 'Resize columns', getContainerSize: measure, onRatioChange,
  };
}
```

Apply these rules in your application stylesheet. Setting the flex basis to zero lets the ratio control the widths even when one pane contains a long line.

```css
.columns { display: flex; height: 20rem; }
.columns > section { flex: 1 1 0px; min-width: 0; overflow: auto; }
```

## Bind the ratio

For TypeScript and Web Components, put this row on the page before running the script. The other examples render their own row.

```html
<div class="columns" id="row">
  <section id="left">Files</section>
  <section id="right">Editor</section>
</div>
```

```ts tab="TypeScript"
import { createSplitter } from '@fae-suite/docking';
import { options } from './splitter-options';

const row = document.getElementById('row')!;
const left = document.getElementById('left')!;
const right = document.getElementById('right')!;
const measure = () => left.offsetWidth + right.offsetWidth;
function resize(ratio: number) {
  left.style.flexGrow = String(ratio);
  right.style.flexGrow = String(1 - ratio);
  splitter.update(options(ratio, resize, measure));
}
const splitter = createSplitter(row, options(0.5, resize, measure));
right.before(splitter.element);
```

```tsx tab="React"
import { useRef, useState } from 'react';
import { Splitter } from '@fae-suite/docking/react';
import { options } from './splitter-options';

export function Columns() {
  const [ratio, setRatio] = useState(0.5);
  const left = useRef<HTMLElement>(null);
  const right = useRef<HTMLElement>(null);
  const measure = () => left.current!.offsetWidth + right.current!.offsetWidth;
  return <div className="columns">
    <section ref={left} style={{ flexGrow: ratio }}>Files</section>
    <Splitter {...options(ratio, setRatio, measure)} />
    <section ref={right} style={{ flexGrow: 1 - ratio }}>Editor</section>
  </div>;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { ref } from 'vue';
import { Splitter } from '@fae-suite/docking/vue';
import { options } from './splitter-options';

const ratio = ref(0.5);
const left = ref<HTMLElement>();
const right = ref<HTMLElement>();
const measure = () => left.value!.offsetWidth + right.value!.offsetWidth;
function resize(next: number) { ratio.value = next; }
</script>

<template>
  <div class="columns">
    <section ref="left" :style="{ flexGrow: ratio }">Files</section>
    <Splitter :options="options(ratio, resize, measure)" />
    <section ref="right" :style="{ flexGrow: 1 - ratio }">Editor</section>
  </div>
</template>
```

```ts tab="Angular"
import { Component, signal } from '@angular/core';
import { Splitter } from '@fae-suite/docking/angular';
import { options } from './splitter-options';

@Component({
  selector: 'app-columns',
  standalone: true,
  imports: [Splitter],
  template: `<div class="columns">
    <section #left [style.flex-grow]="ratio()">Files</section>
    <ui-splitter [options]="handle(left, right)" />
    <section #right [style.flex-grow]="1 - ratio()">Editor</section>
  </div>`,
})
export class Columns {
  readonly ratio = signal(0.5);
  handle(left: HTMLElement, right: HTMLElement) {
    return options(this.ratio(), n => this.ratio.set(n),
      () => left.offsetWidth + right.offsetWidth);
  }
}
```

```ts tab="Web Components"
import { defineSplitter, type SplitterElement } from '@fae-suite/docking/element';
import { options } from './splitter-options';

defineSplitter();
const left = document.getElementById('left')!;
const right = document.getElementById('right')!;
const splitter = document.createElement('ui-splitter') as SplitterElement;
const measure = () => left.offsetWidth + right.offsetWidth;
function resize(ratio: number) {
  left.style.flexGrow = String(ratio);
  right.style.flexGrow = String(1 - ratio);
  splitter.options = options(ratio, resize, measure);
}
resize(0.5);
right.before(splitter);
```

Drag the handle toward the editor. The file pane should grow and stop at 80%. For a horizontal separator, use a flex column, measure pane heights and let the panes shrink with `min-height: 0`.

## Preview and commit changes

Use `onRatioChange` for live resizing. For separate preview and persistence, supply `onRatioPreview` for visible updates and `onRatioCommit` to store the final ratio. In TypeScript, `update()` applies new options and refreshes the accessible separator value. Call `splitter.dispose()` when removing the view.

## Verify both pointer and keyboard resizing

Try dragging between the two regions, then focus the handle and use the arrow keys. Both should update the same ratio. Keep the ratio in the application when it should persist or drive another view.

If the handle moves while the panes stay fixed, check that the resize callback updates the pane tracks using the measured container extent.
