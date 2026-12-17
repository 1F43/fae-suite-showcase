---
title: Grid
description: Display records in a Data Grid or edit the settings of one object in a Property Grid. Both components are part of the dedicated @fae-suite/grid package.
---
[//]: # "Shows readers how to use docs index with guidance on choose a grid, install and size the host, and bind rows."


## Choose a grid

| Task | Component | Configuration |
| --- | --- | --- |
| Compare records across columns | [Data Grid](/grid/data-grid/) | Supply rows, a row key and column accessors. |
| Edit several fields on a selected object | [Property Grid](/grid/property-grid/) | Supply a schema, a value map and a change callback. |
| Load data as the user scrolls | [Paged source](./data.md) | Translate the grid query into a server request. |
| Restore column choices and export data | [Layout and export](./layout.md) | Capture layout changes and use the grid API. |

## Install and size the host

```sh
npm install @fae-suite/grid @fae-suite/ui
```

Load the theme and grid styles once. Both grids virtualize their rows, which means they create elements for the visible region and a small buffer. Give the viewport a height so it can measure how many rows fit. Inside flex or grid containers, allow the host to shrink with `min-height: 0` and `min-width: 0`.

Put the shared options below in `collections.ts`. The ID returned by `getRowId` follows each record through sorting and filtering. Use a stable ID from your data. An array index can point to a different record after a refresh.

```ts
import '@fae-suite/ui/dom.css';
import '@fae-suite/grid/dom.css';
import type { DataGridOptions } from '@fae-suite/grid';

export type Collection = { id: string; name: string; files: number };

export const settings: DataGridOptions<Collection> = {
  rows: [
    { id: 'a', name: 'Design', files: 12 },
    { id: 'b', name: 'Research', files: 4 },
  ],
  getRowId: row => row.id, ariaLabel: 'Collections',
  fitColumnsToWidth: true,
  columns: [
    { id: 'name', header: 'Collection', accessor: row => row.name, sortable: true, grow: 1 },
    { id: 'files', header: 'Files', accessor: row => row.files, dataType: 'number', sortable: true },
  ],
};
```

## Bind rows

Place the view next to `collections.ts`. For TypeScript or Web Components, add `<div id="records" style="height: 22rem"></div>` before the script. For React, Vue or Angular, render the component in your application.

```ts tab="TypeScript"
import { createDataGrid } from '@fae-suite/grid';
import { settings } from './collections';

const host = document.querySelector<HTMLElement>('#records')!;
const grid = createDataGrid(host, settings);
```

```tsx tab="React"
import { DataGrid } from '@fae-suite/grid/react';
import { settings } from './collections';

export function Collections() {
  return <div style={{ height: '22rem' }}>
    <DataGrid settings={settings} />
  </div>;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { DataGrid } from '@fae-suite/grid/vue';
import { settings } from './collections';
</script>

<template>
  <div style="height: 22rem"><DataGrid :settings="settings" /></div>
</template>
```

```ts tab="Angular"
import { Component } from '@angular/core';
import { DataGrid } from '@fae-suite/grid/angular';
import { settings } from './collections';

@Component({
  selector: 'app-collections',
  standalone: true,
  imports: [DataGrid],
  template: '<div style="height: 22rem"><ui-data-grid [settings]="options" /></div>',
})
export class Collections {
  readonly options = settings;
}
```

```ts tab="Web Components"
import { defineDataGrid, type DataGridElement } from '@fae-suite/grid/element';
import { settings, type Collection } from './collections';

defineDataGrid();
const grid = document.createElement('ui-data-grid') as DataGridElement<Collection>;
grid.style.cssText = 'display: block; height: 100%';
grid.settings = settings;
document.getElementById('records')!.append(grid);
```

Click **Files** to sort. In ascending order, Research (4) appears before Design (12). If the header appears without rows, check the computed height of the grid and its parent. If numbers sort alphabetically, check that the accessor returns numbers and the column uses `dataType: 'number'`.

## Refresh records

When the server returns a new array, create `const next = { ...settings, rows: newRows }`. Pass `next` to `grid.update(next)` in TypeScript, replace the bound settings in React, Vue or Angular, or assign `grid.settings = next` on a custom element. Keep column IDs stable to retain users’ column choices.

Call `grid.dispose()` when removing a TypeScript view. The other adapters clean up on unmount. For larger datasets, use a [paged source](./data.md). For editing the fields of one record, start with a [property schema](./schema.md).

## Pick a grid based on what the rows represent

Use Data Grid when every row is a record with the same columns. Use Property Grid when each row describes a different setting on one object. Try ordering the sample records, then use the property example to change one field and see where its value is stored.

Give either view a measurable height. If a virtual viewport looks empty, inspect the host's computed height and check that the data or schema actually reached the view.
