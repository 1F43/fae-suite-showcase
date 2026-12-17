# Component Suite Showcase

Run the component demos and browse their source code in the same window.

![The showcase homepage displaying a live component workspace](./screenshots/showcase.jpg)

| Manual | Try it |
| --- | --- |
| [Core](./core/docs/index.md) | Share state and browser behavior across views. |
| UI | Build forms, menus, and editors. |
| Grid | Sort records and edit properties. |
| Docking | Drag tabs, resize panels, and save a layout. |
| Charts | Inspect time series, heatmaps, and 3D surfaces. |
| [Charts Advanced](./advanced/docs/index.md) | Find access and build instructions for the private package. |
| Docs | Read a guide with live examples and searchable navigation. |

## Run locally

Use Node.js 22.18 or later.

| Task | npm | pnpm | Yarn | Bun |
| --- | --- | --- | --- | --- |
| Install | `npm ci` | `pnpm install` | `yarn install` | `bun install` |
| Build and preview | `npm run dev` | `pnpm run dev` | `yarn run dev` | `bun run dev` |
| Build | `npm run build` | `pnpm run build` | `yarn run build` | `bun run build` |
| Preview the last build | `npm run preview` | `pnpm run preview` | `yarn run preview` | `bun run preview` |
| Check pages and links | `npm run check` | `pnpm run check` | `yarn run check` | `bun run check` |
| Check reader examples while preview is running | `npm run check:examples` | `pnpm run check:examples` | `yarn run check:examples` | `bun run check:examples` |
| Check package imports | `npm run check:packages` | `pnpm run check:packages` | `yarn run check:packages` | `bun run check:packages` |
| Check bundles | `npm run check:bundles` | `pnpm run check:bundles` | `yarn run check:bundles` | `bun run check:bundles` |

Open [the local site](http://127.0.0.1:4400/) after starting the preview. Choose a manual and switch frameworks to see the matching source. If an import fails, reinstall from the lockfile and rebuild.

## Host the static site

Serve `dist/` with directory indexes enabled. Deploy the shared `assets/` folder, `ui/photos/` and the manuals together. Each manual has its own search index in its local `assets/` folder and its own navigation.

## License

[MIT](LICENSE)
