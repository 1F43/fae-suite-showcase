---
title: Client-side catalog
description: Build a reader from JavaScript page definitions when an application already owns the content.
---
[//]: # "Shows how to build a reader from JavaScript page definitions when an application already owns the content."


## Choose how to publish

Use the [static CLI](./index.md) for Markdown articles with individual URLs and a prebuilt search index. Use `mountCatalog` when your application already has an array of pages and you want a reader on a dedicated screen. The catalog uses the URL fragment for navigation and creates its search index in the browser.

Use a browser bundler that resolves packages and CSS. Install `@fae-suite/docs` and add `<div id="app"></div>` to an empty page. Mount one reader when the page loads. It owns the page title, document-level controls and hash navigation for the life of the page. There is no catalog-level unmount handle.

## Define two pages

Save this as `view.ts` and use the entry file for your framework below. The module creates a single reader per document. Remounting moves that same reader back into the page so navigation handlers are installed only once. Each page has a unique ID, group, title and summary. The first page uses sections. The second supplies a mount function for an interactive article.

```ts
import '@fae-suite/docs/reader.css';
import { mountCatalog, type CatalogPage } from '@fae-suite/docs/catalog';

const pages: CatalogPage[] = [
  {
    id: 'records', group: 'Guide', title: 'Records',
    summary: 'Browse the active collection.',
    sections: [{
      title: 'Find a record',
      text: 'Type part of a name to narrow the list.',
      links: [['Try the filter', '#filter']],
    }],
  },
  {
    id: 'filter', group: 'Examples', title: 'Filter records',
    summary: 'Find a collection by name.', keywords: 'search list',
    mount(host) {
      const input = document.createElement('input');
      input.type = 'search';
      input.setAttribute('aria-label', 'Find a collection');
      const result = document.createElement('output');
      const names = ['Design', 'Research', 'Sales'];
      function refresh() {
        const text = input.value.trim().toLowerCase();
        result.value = names.filter(n => n.toLowerCase().includes(text)).join(', ') || 'No matches';
      }
      input.oninput = refresh;
      host.append(input, result);
      refresh();
      return () => { input.remove(); result.remove(); };
    },
  },
];

const reader = document.createElement('div');
let initialized = false;

export function mount(host: HTMLElement) {
  host.append(reader);
  if (!initialized) {
    mountCatalog(reader, {
      title: 'Library guide', pages, initialPage: 'records',
      aliases: { search: 'filter' },
    });
    initialized = true;
  }
  return () => reader.remove();
}
```

::example{#view-source}

Follow **Try the filter** and enter **res**. Only Research should remain. Reload with `#filter` to open the interactive page directly. The alias `#search` also resolves to that page. A section link includes both IDs, for example `#records/find-a-record`.

## Configure page content

| Property | Type | Description |
| --- | --- | --- |
| `sections` | Array | Each section takes `title` and `text`. Add `code`, `codeLanguage`, `codeLabel`, `checklist`, `links` or a `table` with headings and rows. |
| `mount` | Function | Build the interactive page in the provided host. Return cleanup for reader navigation. Omit `sections` to create the default mount point. |
| `outline` | Array | For mounted content, supply `slug`, `title` and a selector matching a heading inside the host. |
| `keywords` | String | Supply terms for search that only appear inside the mounted view. |

The reader indexes section text and code. It cannot infer search terms from arbitrary content created later by a mount function. Include those terms in the page summary or keywords.

## Keep programmatic pages comparable to Markdown pages

For each page definition, provide a reading order, useful section titles, and a stable route. Render a small catalog with two pages, then verify previous and next links follow the configured order.

If navigation works but search misses an explanation, compare what you rendered with the sections used to build the index.
