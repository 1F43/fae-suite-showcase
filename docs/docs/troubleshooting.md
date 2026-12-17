---
title: Troubleshooting
description: Isolate failures in the build, the browser and the deployed site. Start with the first error reported for the page you changed.
---
[//]: # "Shows readers how to use troubleshooting with guidance on the cli cannot find my manual, the checker rejects a page, and a preview is empty or loads twice."


## The CLI cannot find my manual

Run commands from the folder that contains the scripts in `package.json`. The project argument to `docs` identifies the directory containing `docs/` and the optional `docs.config.ts`. Passing `./docs` when the current directory is the project root makes the CLI look inside `docs/docs/`.

```sh
npm run check
```

A missing executable usually means the dependency is absent from this project or dependencies have not been installed. Use the same package manager as the project lockfile. See [Create a manual](./index.md#create-a-manual).

## The checker rejects a page

| Message | What to inspect | How to fix it |
| --- | --- | --- |
| `unique page IDs and an index page are required` | Paths below `docs/` and explicit frontmatter IDs. | Give every page a distinct ID and keep one `index` page. |
| `navigation: list each page ID exactly once` | The navigation array and the IDs in the error. | Add missing entries, remove duplicates and omit the `.md` extension. |
| `unresolved link` | Relative file paths and section fragments. | Link to the Markdown source and confirm the heading still matches the fragment. |
| `unknown example` | The key between `{#` and `}` in the directive. | Add the same key to `examples`, including any hyphens. |
| `unknown setting` | Top-level keys in the config or frontmatter. | Check [supported fields](./configuration.md) and move layout options into `layout`. |

For a navigation error, temporarily omit the explicit list during development. Check the discovered pages and then restore the order you want.

## A preview is empty or loads twice

Open the browser console and inspect the first failing import or exception. Check the module’s named `mount` export. If you render into a chart, grid or workspace, inspect the host’s computed height. Mount after it becomes visible.

Navigate to another article and back. If one press now triggers two actions, check that `mount` returns a cleanup function immediately. Unsubscribe listeners attached to the window, stop timers and dispose components. For async setup, handle a view that closes before initialization finishes. See the [framework examples](./frameworks.md).

## An edit appears locally but disappears after publishing

The development server rebuilds in memory. Production preview reads the files from the last successful build. Run both commands, open a nested URL directly and refresh.

```sh
npm run build
npm run preview -- --port 4398
```

If only the published site fails, compare the requested URL with the configured base. Check `assets/reader.css`, `assets/reader.js` and, when enabled, `assets/search.json`. A server that returns HTML for missing assets can report a successful status and still leave the page unstyled or unsearchable.

## An appearance change seems to have no effect

Reset the development workbench, inspect the computed CSS variable on the affected element and check whether page frontmatter overrides the site setting. A root-level theme setting can also affect mounted UI components. Use [reader-specific keys](./theming.md#choose-a-type-scale) for article text.

## Find the earliest failing boundary

Start with one route that fails. Determine whether it has generated HTML, whether its assets load, and whether the example finishes mounting. Compare it with a neighboring route that uses the same layout.

For a blank preview, inspect the first browser error and the response for its module. For missing search results, check the search index request and whether the queried text was included in a searchable section.
