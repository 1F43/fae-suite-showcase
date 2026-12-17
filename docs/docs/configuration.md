---
title: Configuration
description: Set the site path, group pages, choose the reader layout and adapt theme resources.
---
[//]: # "Shows how to set the site path, group pages, choose the reader layout and adapt theme resources."


## Organize the sidebar

Save `docs.config.ts` next to `package.json`. The file must default-export one config object. Merge these settings with any existing `examples` entries. This example uses the index and filters pages from [Writing articles](./authoring.md). Put each ID in one group, in reading order. The same order determines previous and next links. Set `collapsed: true` to fold longer sections by default. The active page opens its own group.

```ts
import { defineConfig } from '@fae-suite/docs';

export default defineConfig({
  title: 'Library guide',
  base: '/manual/',
  navigation: [
    { label: 'Start here', pages: ['index'] },
    { label: 'Tasks', pages: ['filters'], collapsed: true },
  ],
  layout: { search: 'header', outline: true },
  workbench: true,
});
```

## Site settings

| Property | Type | Description |
| --- | --- | --- |
| title | string | Site name displayed in the header and browser title. |
| base | string | URL path with leading and trailing slashes. Defaults to the site root. |
| logo | string | Local SVG, PNG, WebP or JPEG path for the menu mark. |
| navigation | array | Ordered IDs or groups of pages with a label. |
| navigationIcons | boolean | Show page icons in the sidebar. |
| headerLinks | array | Objects with a label and site path or HTTP(S) destination. |
| recipe | string | Select manual or compact spacing and outline placement. |
| search | boolean | Set to false to omit search and its index. |
| layout | object | Control header, sidebar, outline, breadcrumbs, pagination, themeSwitch and search placement. |
| theme | object | Set accent, fontSize or the path to a stylesheet. |
| examples | object | Map example keys to browser modules. |
| workbench | boolean | Show Appearance in development. |

## Understand the defaults

Without a config file the site uses the project package name or **Documentation**, serves at `/` and lists `index` first. The default `manual` recipe shows the header, sidebar, outline, breadcrumbs, pagination and theme switch. Search appears in the header. Set `search: false` at the top level to omit the search index. Use `layout.search: false` to hide the trigger for one layout.

For a site under `/manual/`, a file named `docs/tasks/import.md` has ID `tasks/import` and URL `/manual/tasks/import/`. Use the ID in navigation. Link to the file with a relative Markdown path. If you assign an explicit frontmatter `id`, use the new ID in navigation, and keep links pointed at the source file.

Use `navigationIcons: true` to display page icons. Supported names are `ClockIcon`, `DocumentIcon`, `TableViewIcon`, `InfoIcon`, `FolderIcon`, `ChartIcon` and `DockIcon`. A `logo` path points to a file under your project. A header link’s `href` is a site path beginning with `/` or an HTTP or HTTPS URL.

## Override one page

Use the `layout` field in frontmatter to hide the outline on a page without sections. Page settings override site layout. Set `layout.search` to `sidebar`, `header` or `false` to choose the trigger location.

```yaml
---
title: Collection overview
icon: TableViewIcon
layout:
  outline: false
  pagination: false
---
```

## Apply a theme

Set `theme.stylesheet` to a CSS file relative to the config. Use `--docs-article-width` to control line length and `--docs-gutter` for side margins. Use shared keys such as `--accent-color` and `--surface-primary` when examples should change with the reader. Add the following field to the config and create `theme.css` beside it.

```ts
theme: { accent: '#3776ce', fontSize: '16px', stylesheet: './theme.css' },
```

```css
:root {
  --docs-article-width: 52rem;
  --docs-gutter: clamp(1rem, 4vw, 3rem);
}
```

Set `workbench: true`, restart the development server and open **Appearance**. Try the compact recipe and change the sidebar or outline. Copy the choices you want into the config, then check a production preview. The Appearance workbench only ships in development.

## Check configuration at the intended base path

Set the base to the folder where the manual will be served. Preview two nested pages and inspect internal links and asset requests at that base. Use page-level overrides for exceptions such as an article that needs a wider reading area.

If links work at the domain root but fail in a subdirectory, compare the configured base, static output folder, and server routing.
