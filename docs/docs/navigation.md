---
title: Navigation and routes
description: Decide which articles appear together, control the order readers follow and keep published URLs stable when files move.
---
[//]: # "Shows readers how to use navigation with guidance on start with the file tree, save a copy, and group the articles."


## Start with the file tree

The CLI discovers Markdown files below `docs/`, including nested folders. It requires exactly one page with the ID `index`. Without an explicit navigation list, that page comes first and the remaining source paths are sorted. A nested folder changes a page’s URL. Use groups to control what the sidebar displays.

Starting from the [two articles in the introduction](./index.md#add-a-second-article), create `docs/tasks/export.md`. Add a heading called **Save a copy** and a link back to the filters article.

```markdown
# Export a collection

## Save a copy

Use **Export** to save the visible records.

[Filter records first](../filters.md#apply-a-filter)
```

## Group the articles

Create `docs.config.ts` next to `package.json`. Each ID appears once. Order within and between groups determines the **Previous** and **Next** destinations.

```ts
import { defineConfig } from '@fae-suite/docs';

export default defineConfig({
  title: 'Library guide',
  base: '/help/',
  navigation: [
    { label: 'Get started', pages: ['index'] },
    { label: 'Collections', pages: ['filters', 'tasks/export'], collapsed: true },
  ],
  headerLinks: [{ label: 'Export', href: '/help/tasks/export/' }],
});
```

Restart the dev server after changing the base. Follow **Next** from the homepage twice. The reader should open **Filter records**, then **Export a collection**. The active page’s group opens even if it starts collapsed.

For a short manual, a flat list such as `navigation: ['index', 'filters', 'tasks/export']` places everything under **Guide**. Choose a flat list or an array of groups. Mixing page IDs and groups at the top level fails validation.

## Map filenames to public URLs

| File | Default page ID | URL with this base |
| --- | --- | --- |
| `docs/index.md` | `index` | `/help/` |
| `docs/filters.md` | `filters` | `/help/filters/` |
| `docs/tasks/export.md` | `tasks/export` | `/help/tasks/export/` |

Use paths relative to the current source file for article links. Use IDs without `.md` in navigation. Header links accept a site path beginning with `/` or a full HTTP or HTTPS address. Include the base in site paths yourself.

### Link to a section

From `docs/index.md` use `[Save a copy](./tasks/export.md#save-a-copy)`. From inside the export article, use `[Save a copy](#save-a-copy)`. The compiler checks the file and the heading. It lowercases headings, drops punctuation and joins spaces with hyphens. A repeated heading receives a suffix such as `-2`. Give headings distinct names to keep those links predictable.

### Move an article without changing its URL

Move `docs/tasks/export.md` to `docs/reports/download.md`. Put the following at the top of the moved file.

```yaml
---
id: tasks/export
title: Download a report
---
```

Keep `tasks/export` in the navigation list. Change links from the homepage to `./reports/download.md`. Run the checker and open the original `/help/tasks/export/` URL. It should show the new title. An ID can preserve a route, but does not create a redirect from an older, different ID.

## Adjust page navigation

Use `layout.breadcrumbs: false` to hide the path above an article. Use `layout.pagination: false` on an endpoint such as a release archive. Keep at least one obvious route back if you hide both the sidebar and pagination. See [Configuration](./configuration.md) for the complete layout settings.

## Move a page with links already in use

Change navigation order separately from changing a page's route. Test keyboard navigation and previous and next links after reordering. When a published URL must change, serve a redirect and update internal links.

If a page can be reached by URL but is missing in the menu, check its ID against the configured navigation groups.
