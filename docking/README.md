# Docking demo

Explore the [Docking showcase](https://1f43.github.io/fae-suite-showcase/products/docking/) or open the [playground](https://1f43.github.io/fae-suite-showcase/docking/playground.html). For the standalone server, run these commands in `docking/` with Node.js 22.18 or later. The package versions in the lockfile must be available from npm.

| Task | npm | pnpm | Yarn | Bun |
| --- | --- | --- | --- | --- |
| Install dependencies | `npm ci` | `pnpm install` | `yarn install` | `bun install` |
| Start the demo | `npm run dev` | `pnpm run dev` | `yarn run dev` | `bun run dev` |
| Build the demo | `npm run build` | `pnpm run build` | `yarn run build` | `bun run build` |

Open the [guide](http://127.0.0.1:5186/docking/) or the [playground](http://127.0.0.1:5186/playground.html). Select **Docs** in the playground to see the guide for the current layout.

Each playground tab keeps its own layout and undo history. **Reset layout** reloads the selected tab's preset, and **Save layout** and **Restore layout** use a separate saved layout for each tab. **Options** changes the active workspace. On Window transfer, **Open group in new window** moves the editor group into a child window.

The layout and framework links below open the matching documentation page. Choose **Open full-size demo** there to use the whole window.

| Example | Local route (relative to the Vite address) |
| --- | --- |
| Acquisition desk, with left and bottom auto-hide groups | `/playground.html` |
| Compact grid | `/playground.html?preset=grid` |
| Floating studio | `/playground.html?preset=floating` |
| Window transfer | `/playground.html?preset=windows` |
| Splitview, Gridview, Paneview | `/layouts.html?view=split`, `grid`, or `pane` |
| Quick starts with editable panel contents and source | `/components.html?framework=typescript`, `react`, `vue`, `angular`, or `element` |

The static build writes to `dist`. [API quick start](https://1f43.github.io/fae-suite-showcase/docking/getting-started/)
