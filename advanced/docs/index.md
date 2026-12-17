---
title: Charts Advanced
description: Set up the private package or choose a public chart for your application.
---

## Package access

Charts Advanced is a private package for financial charts, order flow and drawing tools. Ask the maintainer for access to its repository. The [Charts manual](/charts/) covers the public packages. Start with [Candlesticks](/charts/candlesticks/) for price series and [Linked panes](/charts/panes/) for aligned signals.

## Build an authorized checkout

Run these commands from the private repository root after its public dependencies are available on npm. Its README contains the package entry points and mount, update and disposal examples.

```sh
npm install
npm run build
npm run check:package
```

For a public preview, run the candlestick example in the Charts manual. Confirm that the time axis matches the expected intervals and that the arrow keys read the selected prices.
