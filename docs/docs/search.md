---
title: Search and indexing
description: Decide where search appears, understand what goes into the index and test which section opens for a query.
---
[//]: # "Shows readers how to use search with guidance on try search in this manual, choose the trigger location, and understand what gets indexed."


## Try search in this manual

Open search with **Ctrl K** or **⌘ K**. Type **Match case**. Use the arrow keys to select the result under **Editable previews** and press Enter. The reader opens the section where the switch is explained. Open search again and use Escape to return to the page.

A search result points to a section, so a useful heading takes readers closer to the answer. Compare a heading like **Restore column widths** with a generic heading like **Options**.

## Choose the trigger location

Set `layout.search` in `docs.config.ts`. Use the header when the sidebar is often hidden. Use the sidebar when header space is limited.

```ts
import { defineConfig } from '@fae-suite/docs';

export default defineConfig({
  title: 'Library guide',
  layout: { sidebar: true, search: 'sidebar' },
});
```

| Setting | Effect |
| --- | --- |
| `layout.search: 'header'` | Places the trigger in the topbar. This is the default. |
| `layout.search: 'sidebar'` | Places the trigger above page navigation. |
| `layout.search: false` | Hides the trigger for this layout. The site can still generate an index. |
| `search: false` | Disables site search and omits the generated search index. |

A page can override `layout.search` in its frontmatter. Site-wide `search: false` still takes precedence.

## Understand what gets indexed

During a static build, Docs writes `assets/search.json` under the output directory. A page’s title, description, heading hierarchy, article text, inline code and code fences supply terms. The search engine splits camel-case identifiers into words. Try searching for a callback by its exact name as well as by the words in it.

The index is built before a live example runs. If a setting only appears in a dynamic component, write its name and purpose in the surrounding article or a property table. The [client-side catalog](./catalog.md) also accepts `keywords` on pages assembled from JavaScript.

## Check the deployed index

1. Search for a distinctive word from a newly added section in development.
2. Build and preview the site. Repeat the query and open the result directly in a new tab.
3. If production results are stale, inspect the response for `assets/search.json` under the configured base. Check that the server returns JSON from the same build as the article.

A host that sends the homepage HTML for every unknown path can return a successful status for a missing index. Check the response body as well as the status. See [Troubleshooting](./troubleshooting.md) for missing files and broken section links.

## Verify the result opens the relevant section

Use an exact feature name, a term that only appears in one section, and a query with no results. Confirm that keyboard selection opens the right route and scrolls to the matched section.

If newly published text does not appear, rebuild the index from the same articles that produced the HTML. Check caching of the search asset separately from caching of the page.
