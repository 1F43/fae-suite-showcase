---
title: Scatter
description: Compare two numeric variables across one or more series.
---
[//]: # "Each point has an X and Y coordinate."


Each point has an X and Y coordinate. Use a bubble chart when size represents a third variable.

::example{#scatter}

## Preserve the pairs in your source records

Each dot uses the two measurements from one observation. Keep the original ID if a click should select that record elsewhere. Use distinct series for groups you want readers to compare.

Review the extremes in the tooltip after setting the domain. If most dots overlap, reduce marker opacity or use a [heatmap](./heatmap.md) for density.

## Props

| Property | Type | Description |
| --- | --- | --- |
| `series` | `ScatterSeries[]` | Named sets of points. Each point takes `x`, `y`, and an optional `name`. |
| `pointSize` | `number` | Optional point diameter in pixels. Defaults to twice `--chart-point-radius`. |
| `xScale` / `yScale` | `'linear' \| 'log'` | Independent scale settings. Logarithmic coordinates must be positive. |
