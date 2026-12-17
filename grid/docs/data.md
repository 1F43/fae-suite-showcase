---
title: Filtering and remote data
description: Choose where a query runs and how many records to keep in the browser.
---
[//]: # "Shows readers how to use docs data with guidance on filter local rows, explain an empty view, and request a page."


## Filter local rows

Use `globalFilter` for text that searches across columns. Connect a [Search input](/ui/search/) by sending the new string in the next grid settings. Set `searchable: false` on columns to exclude. Use `columnFilters` for column-specific criteria, `valueFilters` for included or excluded values and `comparisons` for numeric comparisons.

The viewport only paints nearby rows. It can still sort and filter every record in the supplied array. Use `overscan` to trade extra mounted rows for smoother fast scrolling. For wide tables enable `columnVirtualization`. If rows are uniform, use a fixed `rowHeight`.

## Explain an empty view

An empty collection and a search with no matches need different instructions. Use `emptyContent` to explain how to add the first record. Use `noResultsContent` to tell users how to clear their filters. A search should preserve the original collection so that clearing the input restores the rows.

```ts
const messages = {
  emptyContent: 'Add a project to get started.',
  noResultsContent: 'No matches. Clear the search to see all projects.',
  loadingContent: 'Loading projects…',
};
```

Spread `messages` into the options passed to `createDataGrid`. When updating the grid, include those messages in the next options together with the rows, columns and filter. Set `loading: true` while the initial request is pending. Only supply `errorContent` while an error is active. The grid displays that message even if it already has rows. Clear the option when retrying or after a successful load.

## Request a page

Use one source at a time. Supply `rows` for an array, `store` for a shared grid store or `dataSource` for a paged window. The following function expects an application endpoint that accepts the current query, cursor, direction and limit and returns a page. Apply filters and sorting on the server before slicing the result.

```ts
import { createDataGrid, type DataGridOptions } from '@fae-suite/grid';
import { createDataGridPageSource } from '@fae-suite/grid/data';

type RecordRow = { id: string; name: string };
export function mountRecords(host: HTMLElement, endpoint?: string) {
  const getRowId = (row: RecordRow) => row.id;
  const options: DataGridOptions<RecordRow> = {
    getRowId,
    ariaLabel: 'Records',
    columns: [{ id: 'name', header: 'Name', accessor: row => row.name, sortable: true, filterable: true }],
  };
  if (!endpoint) {
    const rows = [{ id: 'a', name: 'Design' }, { id: 'b', name: 'Research' }];
    const grid = createDataGrid(host, { ...options, rows });
    return () => grid.dispose();
  }

  const source = createDataGridPageSource<RecordRow>({
    getRowId, pageSize: 50, maxPages: 6,
    async load({ signal, ...request }) {
      const response = await fetch(endpoint, {
        method: 'POST', signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });
      if (!response.ok) throw Error('Could not load records');
      return response.json();
    },
  });
  const grid = createDataGrid(host, {
    ...options, dataSource: source,
    remoteOperations: { sorting: true, filtering: true },
  });
  return () => { grid.dispose(); source.dispose(); };
}
```

A response includes the rows and a cursor for each adjacent page. Return `null` at a boundary. The grid can evict older pages, so an earlier cursor must be usable again. Pass the supplied abort signal to your transport so a superseded request can stop.

```json
{ "rows": [{ "id": "a", "name": "Design" }], "before": null, "after": "page-2" }
```

## Connect the endpoint

Save `mountRecords` as `records.ts`. Put the following in `view.ts`. Run it first without a backend. You should see Design and Research. Open the Name filter and clear Research to confirm local filtering works. Then call `mountRecords(host, '/api/records')` with a POST endpoint that returns the page format above to enable server-side filtering and sorting.

```ts
import '@fae-suite/grid/dom.css';
import { mountRecords } from './records';

export function mount(host: HTMLElement) {
  host.style.height = '22rem';
  return mountRecords(host);
}
```

Choose your framework below. Use `<div id="app"></div>` for TypeScript, render `Example` in React or Vue, import `Example` and use `<app-example />` in Angular, or load the module and add `<example-view></example-view>` for Web Components.

::example{#view-source}

After connecting the endpoint, inspect the first POST in the browser network panel. Sort the Name column and check that the next request includes the new sort order. Call `dispose()` before removing the TypeScript host. The other examples run cleanup on unmount.

## Handle loading and errors

Read `source.getSnapshot()` after a change and subscribe with `source.subscribe(listener)`. Use `loading` to distinguish initial loading from adding pages on either side. Show a retry action for `error` and call `source.retry()` on demand. Call the subscription’s return value before disposing the source.

## Group and summarize

For local groups, set `grouping.getPath` to return a list of group IDs and labels from outermost to innermost. Configure `summaries.totalItems` for the table or `groupItems` for each group. With partial data, return the server totals through `remoteValues` and `remoteGroupValues` so the result covers the complete query. In the [live example](/grid/data-grid/), compare **Group by collection** with **Use paged source**.

## Test a filter change during a request

Start one request, change the filter, then let the earlier response finish. The visible rows should belong to the current filter. Reset pagination for a new query and preserve the existing token only while fetching more rows for that query.

If sorting or filtering looks correct on just one page, check where those operations run. For a remote data set, apply the query to the collection before paging it.
