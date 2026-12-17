---
title: Docs
description: Write articles in Markdown, embed running examples and publish a searchable website. This manual uses the same reader, code blocks and navigation you can use in your project.
---
[//]: # "Shows readers how to use docs index with guidance on choose a workflow, create a manual, and write the first page."


## Choose a workflow

| What you want to do | Where to begin |
| --- | --- |
| Publish documentation alongside a package | [Create a manual](#create-a-manual) using a folder of Markdown files. |
| Organize a large site | [Group pages and control routes](./navigation.md), then [configure search](./search.md). |
| Show users how a component behaves | [Mount a live example](./examples.md), [choose a framework](./frameworks.md) and [expose editable settings](./previews.md). |
| Match an existing product | [Customize the reader](./theming.md) or [embed a catalog in your application](./catalog.md). |
| Put a site online | [Check the production build](./publishing.md) and [diagnose deployment errors](./troubleshooting.md). |

## Create a manual

Use Node.js 22.18 or later and a registry that provides `@fae-suite/docs`. Work in the folder containing your project’s `package.json`. If you already have that file, skip initialization.

```sh
npm init -y
```

Install Docs. The shared theme uses Segoe UI when available and includes Inter as a fallback. Select your package manager above the command. The selected manager also applies to later commands across the suite.

```sh
npm install @fae-suite/docs
```

Create a `docs` directory. The smallest project has these two files.

```text
package.json
docs/
  index.md
```

### Write the first page

Save the following as `docs/index.md`. The first level-one heading supplies the page title. Level-two and level-three headings appear in the article outline. Each section gets a direct link and a search entry.

```markdown
# Library guide

## Open a collection

Choose a collection in the sidebar. Its records appear in the main panel.

### Change the order

Select the Name header to sort the records. Select it again to reverse the order.
```

### Add the project commands

Merge these scripts into your existing `package.json`. Keep existing fields and choose different script names if any of these are already in use. The dot tells the CLI to look for `docs/` in the current directory.

```json
{
  "scripts": {
    "dev": "docs dev .",
    "check": "docs check .",
    "build": "docs build .",
    "preview": "docs preview ."
  }
}
```

## Preview your work

Start the development server and open the printed address, normally `http://127.0.0.1:4397/`.

```sh
npm run dev
```

1. Choose **Change the order** in the outline. On a narrow screen, expand **On this page** first. The URL should end in `#change-the-order`.
2. Open search with **Ctrl K** or **⌘ K**. Type **reverse** and open the result. The reader jumps to the section that contains that word.
3. Edit the paragraph in `docs/index.md`. Save, wait for the rebuild message and refresh the browser. The dev server keeps its output in memory.

## Add a second article

Create `docs/filters.md`. The description appears below the article title. The link points at the heading in the first article.

```markdown
---
title: Filter records
description: Narrow a collection by name.
---

## Apply a filter

Type part of a name in the search field. Clear it to show every record.

[Return to the collection](./index.md#open-a-collection)
```

Add `[Filter records](./filters.md)` to the bottom of `docs/index.md`. Save both files and refresh. The reader discovers the second article automatically. To choose a different reading order or add groups, [configure navigation](./navigation.md).

## Check and build

In another terminal, run the following commands from the same folder. Preview uses a separate port so you can leave the development server running.

```sh
npm run check
npm run build
npm run preview -- --port 4398
```

Open `http://127.0.0.1:4398/filters/` directly. Reload, follow the link back to the first page, and test search. The files to publish are under `dist/docs/`. If your site will live under a path such as `/help/`, [set the base path](./publishing.md#serve-the-files) before you build.

## See how this page is written

This block shows the Markdown for the article you are reading. Look for the headings that make up the outline and the example directive at the end. The suite supplies the package-manager tabs. For a manual of your own, [group commands using labeled fences](./authoring.md#package-manager-tabs).

::example{#article-source}

## Publish a small complete manual first

Create a start page and one task page. Give the task page a heading readers would search for, add a live example if the behavior is easier to understand in the browser, and place the page in navigation before previewing.

Follow the same route after building the static output. Check titles, internal links, styles and at least one search result before adding more pages.
