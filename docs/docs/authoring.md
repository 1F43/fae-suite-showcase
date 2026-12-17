---
title: Writing articles
description: Give each task a stable page, link to related tasks and keep code and option tables close to the instructions that use them.
---
[//]: # "Shows readers how to use authoring with guidance on page titles and links, apply a filter, and what belongs in frontmatter."


## Page titles and links

Open `docs/filters.md` from the [introduction](./index.md#add-a-second-article), or create it if you are starting here. A frontmatter description appears underneath the title and contributes to search. Use second- and third-level headings for the page outline. Link to another Markdown file relative to the current file. Docs checks the target page and heading when it compiles.

```markdown
---
title: Filter records
description: Narrow the visible list by name.
---

## Apply a filter

Enter a name in the search field. Clear the field to restore every record.

Return to [Open a collection](./index.md#open-a-collection).
```

Add `[Filter records](./filters.md)` to the index. If you configured an explicit navigation order, include the ID `filters` in that list too. Keep the filename or set a stable `id` before sharing a public URL.

### What belongs in frontmatter

| Field | Purpose |
| --- | --- |
| `title` | Sets the page heading, sidebar label and search title. When omitted, a leading level-one heading becomes the title. |
| `description` | Gives readers a summary under the title and supplies searchable text. |
| `id` | Overrides the route derived from the filename. Use a stable ID when moving a published page. |
| `icon` | Names a supported sidebar icon. Enable `navigationIcons` in the config. |
| `layout` | Overrides selected site layout settings for this article. |

The reader removes a leading level-one heading from the article body. When you supply both, the frontmatter title wins. Start the first section with `##` and use `###` for subsections. See [Navigation and routes](./navigation.md) for filename changes and section anchors.

## Code variants

Place fenced blocks side by side and add a distinct `tab` label to each language. The reader combines adjacent blocks into a CodeBlock. A paragraph between the blocks starts a separate example.

~~~~markdown
```ts tab="TypeScript"
const options: { clearable: boolean } = { clearable: true };
```

```js tab="JavaScript"
const options = { clearable: true };
```
~~~~

This is how the pair above renders. Choose a language to compare the declaration and use the copy button to take just the selected code.

```ts tab="TypeScript"
const options: { clearable: boolean } = { clearable: true };
```

```js tab="JavaScript"
const options = { clearable: true };
```

## Package manager tabs

In your own project, use separate labeled command fences when commands differ between package managers. Keep all four fences together. The reader only copies the command in the active tab.

~~~~markdown
```sh tab="npm"
npm install @fae-suite/docs
```

```sh tab="pnpm"
pnpm add @fae-suite/docs
```

```sh tab="Yarn"
yarn add @fae-suite/docs
```

```sh tab="Bun"
bun add @fae-suite/docs
```
~~~~

For comparison, try the package selector used in this manual.

```sh
npm install @fae-suite/docs
```

## Property tables and notes

Use three headers, **Property**, **Type** and **Description**, to get a searchable API table. Begin a blockquote with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]` on a separate line to provide context at the point of use.

```markdown
| Property | Type | Description |
| --- | --- | --- |
| clearable | boolean | Show a button that clears the filter. |

> [!TIP]
> Clear the field before changing collections.
```

> [!TIP]
> Use the same option name in the table, code and instructions. Readers can then search for it directly.

The following table uses the same syntax. Type a property name into the table filter to narrow the list.

| Property | Type | Description |
| --- | --- | --- |
| clearable | boolean | Show a button that clears the filter. |
| disabled | boolean | Prevent text entry and interaction. |
| placeholder | string | Show a prompt when the field is empty. |

## Inspect this article

Compare this source with the rendered headings, linked sections, tabs and callouts above. The outer four-tilde fences let an article display an example that contains its own three-backtick fences.

::example{#article-source}

## Turn a feature list into a task

Write the result in the opening sentence. Place installation, sample files, and configuration next to the first exercise that uses them. Put constraints where the reader will encounter them, such as next to a setting that controls an empty state.

After renaming a heading, follow inbound links and a saved search result. A heading ID is part of the route readers can bookmark.
