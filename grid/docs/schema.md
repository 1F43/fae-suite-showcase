---
title: Property schemas and editors
description: Describe the settings an object exposes, choose editors and update dependent fields as the values change.
---
[//]: # "Shows readers how to use schema with guidance on define the schema, apply an edit, and choose and validate an editor."


## Define the schema

A schema describes each property’s ID, visible label, category and editor. The values object stores the current value under the same ID. Bind these separately so a translated label or reordered category leaves persisted settings intact.

Save this as `inspector.ts` after [installing Grid](/grid/). The schema stays the same while values change.

```ts
import '@fae-suite/ui/dom.css';
import '@fae-suite/grid/dom.css';
import type { PropertyGridOptions } from '@fae-suite/grid';

export type Values = PropertyGridOptions['values'];
export const initial: Values = { guides: true, spacing: 8 };
export const schema: PropertyGridOptions['schema'] = [
  { id: 'guides', label: 'Show guides', category: 'View', editor: 'boolean' },
  { id: 'spacing', label: 'Spacing', category: 'View', editor: 'number',
    min: 4, max: 32, step: 4, visibleWhen: { propertyId: 'guides', equals: true } },
];
```

## Apply an edit

Render the view inside a container with a height of `22rem`. For TypeScript or Web Components, give the container `id="inspector"`. React takes the schema and values as separate props. Vue, Angular and the custom element receive a settings object.

```ts tab="TypeScript"
import { createPropertyGrid } from '@fae-suite/grid';
import { schema, initial } from './inspector';

const host = document.querySelector<HTMLElement>('#inspector')!;
const settings = {
  ariaLabel: 'Guide settings', schema, values: initial,
  onValueChange(id: string, value: unknown) {
    settings.values = { ...settings.values, [id]: value };
    grid.update(settings);
  },
};
const grid = createPropertyGrid(host, settings);
```

```tsx tab="React"
import { useState } from 'react';
import { PropertyGrid } from '@fae-suite/grid/react';
import { schema, initial } from './inspector';

export function Inspector() {
  const [values, setValues] = useState(initial);
  return <PropertyGrid ariaLabel="Guide settings" schema={schema} values={values}
    onValueChange={(id, value) => setValues(old => ({ ...old, [id]: value }))} />;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { shallowRef } from 'vue';
import { PropertyGrid } from '@fae-suite/grid/vue';
import { schema, initial } from './inspector';

const values = shallowRef(initial);
function edit(id: string, value: unknown) {
  values.value = { ...values.value, [id]: value };
}
</script>

<template>
  <PropertyGrid :settings="{ ariaLabel: 'Guide settings', schema, values, onValueChange: edit }" />
</template>
```

```ts tab="Angular"
import { Component, signal } from '@angular/core';
import { PropertyGrid } from '@fae-suite/grid/angular';
import { schema, initial } from './inspector';

@Component({
  selector: 'app-inspector',
  standalone: true,
  imports: [PropertyGrid],
  template: '<ui-property-grid [settings]="settings()" />',
})
export class Inspector {
  readonly settings = signal({
    ariaLabel: 'Guide settings', schema, values: initial,
    onValueChange: (id: string, value: unknown) => this.edit(id, value),
  });
  edit(id: string, value: unknown): void {
    this.settings.update(s => ({ ...s, values: { ...s.values, [id]: value } }));
  }
}
```

```ts tab="Web Components"
import { definePropertyGrid, type PropertyGridElement } from '@fae-suite/grid/element';
import { schema, initial, type Values } from './inspector';

definePropertyGrid();
const grid = document.createElement('ui-property-grid') as PropertyGridElement;
grid.style.cssText = 'display: block; height: 100%';
function render(values: Values) {
  grid.settings = {
    ariaLabel: 'Guide settings', schema, values,
    onValueChange(id, value) { render({ ...values, [id]: value }); },
  };
}
render(initial);
document.getElementById('inspector')!.append(grid);
```

Call `grid.dispose()` before removing the TypeScript host. Framework adapters and the custom element dispose the grid on removal.

Turn off **Show guides**. The spacing editor disappears while its value stays in the object. When guides are enabled again, the editor shows the previous spacing. Decide separately whether hidden properties belong in a submitted payload.

## Choose and validate an editor

Use `text` for strings, `boolean` for switches and `select` for a fixed set of label/value pairs. Numeric values must be finite, within the supplied bounds and aligned to a positive step. Use `error` for application feedback. Use `readonly` for information such as an owner. A `secret` editor masks the display. Only pass values the current user is allowed to access.

## Mount a custom editor

In [Property Grid](/grid/property-grid/), the Density row uses a UI choice toggle. `mountEditor` receives a host and a state object. Render from `state.value` and send changes to `state.commit`. The grid delivers accepted changes through `onValueChange`. Return `update(next)` and `dispose()` so a recycled row uses the latest property and releases the component when removed.

## Control search and categories

Set `searchable` to display the built-in field or bind an external input to `globalFilter` and `onGlobalFilterChange`. To preserve folded groups across object selections, pass a set of `collapsedCategories` and replace that set in `onCategoryExpandedChange(category, expanded)`. Keep a separate set for unrelated schemas.

## Update a field and its dependents together

Use the demo to change the option that controls whether a dependent setting appears. Update the value object first, then let the grid reevaluate that setting against the current values. Preserve the underlying key even when the displayed caption changes.

If an editor shows an old value, inspect whether the callback committed it under the schema field ID. Confirm that the editor's value type matches what the field accepts.
