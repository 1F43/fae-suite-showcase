---
title: Check and publish
description: Validate internal links and example bundles, then serve the static output at the configured base path.
---
[//]: # "Shows readers how to use publishing with guidance on run the project scripts, cli reference, and serve the files."


## Run the project scripts

Use the scripts from [Create a manual](./index.md). Run the checks before building. Preview reads the generated files so you can test a deep link and reload it directly.

```sh
npm run check
npm run build
npm run preview
```

## CLI reference

The scripts call `docs <command> <project>`. The project is the directory containing `docs/` and the optional `docs.config.ts`. Use `.` for the current directory. Run a local binary through your package scripts.

| Command | Reads | Result |
| --- | --- | --- |
| `dev .` | Source files | Serves an in-memory build on loopback, watches changes and reports rebuilds. Refresh the browser after editing. |
| `check .` | Source files | Checks settings, page IDs, Markdown links and browser bundles without replacing the output directory. |
| `build .` | Source files | Writes a static site and `docs-build.json` to `dist/docs/`. |
| `preview .` | Last build | Serves the static output. Rebuild to see edits. |

Both servers default to port `4397`. To preview while the development server is still running, use a separate port. Open the printed URL, including the configured path. Restart the server when changing the base path.

```sh
npm run preview -- --port 4398
```

## Serve the files

The build writes `dist/docs/`. Serve its contents at the configured base. For `base: '/manual/'`, the index belongs at `/manual/index.html` and assets belong under `/manual/assets/`. Configure directory indexes so an article such as `/manual/filters/` resolves to its own HTML file.

## Troubleshoot a build

- **Output directory belongs to another build** — Check which project owns `dist/docs/`. The CLI looks for its own build marker before replacing an existing directory. Keep other build output separate.
- **Preview cannot find the build marker** — Run the build script in the same project first.
- **Unresolved link** — Check the relative filename and heading slug. A renamed heading changes its anchor.
- **Unknown example** — Match the directive key to the examples map, then check the module path and its exported `mount` function.
- **Missing navigation entry** — Add the page ID once or remove the explicit list to use automatic discovery.
- **Missing styles after publishing** — Compare the asset URL with the configured base and the directory the server exposes.

Test the built site with a direct page load, a search result and a live example. Rebuild after changing content or the site path.

## Check the deployed output before sharing it

Serve the static folder using the intended URL prefix, then open a nested article directly. Follow its browser-loaded assets, choose an example, and run a search that leads to a section anchor.

If preview works but deployment fails, inspect network requests for the reader script and search index. Verify content types and path prefixes before rebuilding examples.
