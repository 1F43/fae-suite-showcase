# Charts demo

The catalog uses `@fae-suite/charts-core`, `@fae-suite/charts-cartesian` and `@fae-suite/charts-spatial`. Run these commands from the [showcase root](../README.md) with Node.js 22.18 or later.

| Task | npm | pnpm | Yarn | Bun |
| --- | --- | --- | --- | --- |
| Install dependencies | `npm ci` | `pnpm install` | `yarn install` | `bun install` |
| Start the demo | `npm run demo:charts` | `pnpm run demo:charts` | `yarn run demo:charts` | `bun run demo:charts` |
| Build the demo | `npm run build:charts` | `pnpm run build:charts` | `yarn run build:charts` | `bun run build:charts` |

Open [Charts](http://127.0.0.1:4399/charts/). Search by chart name to see the plot, sample data and source code.

The demo build writes to `charts/dist/docs/`. Serve the output at `/charts/`.
