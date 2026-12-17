---
title: Columns and editors
description: Give each column a data value, a display format and an optional editor. Keep changes in the application’s row collection.
---
[//]: # "Shows readers how to use columns with guidance on read and display a value, commit an edit, and run the editor."


## Read and display a value

The column’s `accessor` reads the underlying value. Return a number for a numeric column so the grid can compare 10 with 2 numerically. Use `filterValue` for a separate filter key, `searchValue` for searchable text and `exportValue` for the value written to a file.

Use `size` for the initial width and `grow` to assign spare space. Mark a column `resizable` or `movable` to let the user change its placement. Enable `rowHeightMode: 'auto'` with `wrapLines` on a notes column to accommodate longer values.

## Commit an edit

Open [Data Grid](/grid/data-grid/) and edit the **Files** column. Its number editor commits a bounded value. The following version finds the row by ID, replaces that record and updates the grid. In a remote application, report a failed save and restore the last confirmed value.

```ts
import { createDataGrid, type DataGridOptions } from '@fae-suite/grid';

type Asset = { id: string; name: string; files: number };
export function mountAssets(host: HTMLElement, initial: Asset[]) {
  let rows = initial;
  const settings = (): DataGridOptions<Asset> => ({
    rows, getRowId: row => row.id, ariaLabel: 'Assets',
    columns: [
      { id: 'name', header: 'Asset', accessor: row => row.name, grow: 1 },
      { id: 'files', header: 'Files', accessor: row => row.files, dataType: 'number',
        editor: { type: 'number', min: 0, max: 999, step: 1,
          onCommit(row, value) {
            rows = rows.map(item => item.id === row.id ? { ...item, files: Number(value) } : item);
            grid.update(settings());
          },
        },
      },
    ],
  });
  const grid = createDataGrid(host, settings());
  return () => grid.dispose();
}
```

## Run the editor

Save `mountAssets` above as `assets.ts`. Put this adapter in `view.ts` beside it. The view supplies two editable records and gives the grid a measurable height.

```ts
import '@fae-suite/grid/dom.css';
import { mountAssets } from './assets';

export function mount(host: HTMLElement) {
  host.style.height = '22rem';
  return mountAssets(host, [
    { id: 'a', name: 'Design', files: 12 },
    { id: 'b', name: 'Research', files: 4 },
  ]);
}
```

Choose your framework below. Use `<div id="app"></div>` for TypeScript, render `Example` in React or Vue, import `Example` and use `<app-example />` in Angular, or load the module and add `<example-view></example-view>` for Web Components.

::example{#view-source}

Edit the file count for Research, then move focus to the other row. Only the record with ID `b` should change. Call `dispose()` before removing the TypeScript host. The other examples run cleanup on unmount.

## Customize a cell

Use `mountCell(host, state)` to show a badge, link or UI component. Set the initial content from `state.row` and return an object with `update(next)` and `dispose()`. Virtualization can reuse a cell. Read the current row in each update and remove any subscriptions when the cell is released. Use `cellClassName` instead when only the appearance changes.

## Select and inspect rows

Use `selectionMode: 'multiple'` for bulk operations. `onSelectionChange` receives a set of row IDs and a change record. To control selection externally, store a fresh set and supply it as `selectedRowIds`. Use `mountDetail` to show additional information below a record. Set `detailEstimatedHeight` near its usual height to reduce movement as the grid measures it.

## Verify edits by record identity

Sort the sample table, then edit one row. Check that the application updates the record selected by its key, since the displayed row number changed when you sorted. Keep the underlying numeric or date value available even if the cell shows formatted text.

If an edit disappears on the next render, check whether the edit callback writes the value into the application's rows before the grid receives them again.
