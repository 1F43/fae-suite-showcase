---
title: Layout and export
description: Save the user’s column choices independently from the underlying records and export the intended rows.
---
[//]: # "Shows readers how to use docs layout with guidance on capture and restore, wire save restore and export, and select an export scope."


## Capture and restore

Use `initialLayout` for a one-time restore. For ongoing control, pass `layoutState` and update it in `onLayoutStateChange`. Keep a copy of the current layout for a **Save layout** command. The API returned by `createDataGrid` also exposes `setLayout` for applying a saved state.

```ts
import { createDataGrid, type DataGridOptions } from '@fae-suite/grid';
import type { DataGridLayoutState } from '@fae-suite/grid/data';
import { exportDataGridCsv } from '@fae-suite/grid/export/csv';

export function mountTable<T>(host: HTMLElement, options: DataGridOptions<T>) {
  let current: DataGridLayoutState = options.initialLayout ?? {};
  const grid = createDataGrid(host, {
    ...options,
    onLayoutStateChange(state) {
      current = state;
      options.onLayoutStateChange?.(state);
    },
    exportOptions: { fileName: 'records', scope: 'filtered', exporters: { csv: exportDataGridCsv } },
  });
  return {
    save: () => structuredClone(current),
    restore: (saved: DataGridLayoutState) => grid.setLayout(saved),
    download: () => grid.exportFile('csv'),
    dispose: () => grid.dispose(),
  };
}
```

Layout state can contain column order, widths, fixed and hidden column IDs, sorting, comparisons and value filters. Store it per table and user. If a release renames a column, migrate or discard entries that reference its previous ID.

## Wire save, restore and export

Use `collections.ts` from [Bind rows](./index.md) and save `mountTable` above as `table.ts`. Create `view.ts` next to those files. This keeps a single saved snapshot in memory until the page closes.

```ts
import { settings } from './collections';
import { mountTable } from './table';

export function mount(host: HTMLElement) {
  const tools = document.createElement('div');
  const body = document.createElement('div');
  body.style.height = '22rem';
  host.append(tools, body);
  const table = mountTable(body, settings);
  let saved = table.save();
  function action(label: string, run: () => void) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.onclick = run;
    tools.append(button);
  }
  action('Save layout', () => { saved = table.save(); });
  action('Restore', () => table.restore(saved));
  action('Export CSV', () => table.download());
  return () => { table.dispose(); tools.remove(); body.remove(); };
}
```

Choose your framework below. Use `<div id="app"></div>` for TypeScript, render `Example` in React or Vue, import `Example` and use `<app-example />` in Angular, or load the module and add `<example-view></example-view>` for Web Components.

::example{#view-source}

Resize a column, save, resize again and restore. Check that the first width returns and the CSV contains the filtered records. Call `dispose()` before removing the TypeScript host. The other examples run cleanup on unmount.

## Select an export scope

`exportRows('selected')` returns the original selected records for an application operation. Data Grid enables export formats individually through `exportOptions.exporters`. Import `exportDataGridCsv` or `copyDataGridCsv` from `@fae-suite/grid/export/csv`, and `exportDataGridJson` from `@fae-suite/grid/export/json`. These three exporters need no extra packages. Set `exportOptions.scope` to `filtered`, `page` or `selected` before exporting. Remote exports only include records supplied to the grid. For a complete remote export, send the active query to an export service.

## Enable PDF or Excel exports

Install the library for the format you need.

```sh
npm install jspdf
```

```sh
npm install fflate
```

Add the matching exporter to the options you already pass to Data Grid. The options work with TypeScript, React, Vue, Angular and Web Components.

```ts
import type { DataGridExportOptions } from '@fae-suite/grid';
import { exportDataGridPdf } from '@fae-suite/grid/export/pdf';
import { exportDataGridXlsx } from '@fae-suite/grid/export/xlsx';

export const exportOptions: DataGridExportOptions = {
  fileName: 'collections',
  exporters: { pdf: exportDataGridPdf, xlsx: exportDataGridXlsx },
};
```

For a single format, keep its import and its entry in `exporters`. The header menu lists the formats the grid can run. If you set `formats` to limit the menu, include the chosen format there. An explicit call to `exportFile` rejects when the requested exporter is missing. Use the individual entry points to load only the formats you need.

| Property | Type | Description |
| --- | --- | --- |
| `exportable` | boolean | Exclude a display-only column from the file by setting this column option to false. |
| `exportHeader` | string | Give a column a different caption in the exported result. |
| `exportValue` | function | Convert a record to a cell value without rendering a component. |
| `exportOptions.pdfTheme` | object | Specify print colors, type sizes and spacing independently of the screen theme. |
| `exportOptions.onError` | function | Receive the error and format so the UI can explain the failure. |

Try saving the layout in [Data Grid](/grid/data-grid/), moving a column and restoring it. Use **Export CSV** to compare the result with your filtered view.

## Restore preferences against the current columns

Save a layout after resizing and moving two columns, then open the grid with an extra column. Use the stable column IDs to match saved settings and let the newly introduced column use its default.

Before exporting, decide whether the reader expects selected, filtered, or full rows. Give the export the intended rows and check the downloaded header order against the visible or requested columns.
