---
title: Custom charts
description: Design a new mark while keeping chart axes, navigation, selection and tooltips.
---
[//]: # "Shows readers how to use custom chart with guidance on separate coordinates from the mark and coordinates and interaction."


## Preview

Each stack shows a simulated distribution around the measured point. The color tracks whether the value rose or fell. Use `createCustomSeries` from `@fae-suite/charts-cartesian` to build a series, then pass it to `createCartesianChart`. The renderer calls `paint` once per visible series during the base pass.

::example{#custom-chart}

## Separate coordinates from the mark

Prepare each item in data coordinates. Use the chart's coordinate mapping when drawing, and use the same projected geometry for hover or hit testing. Start with a single mark so you can check its position against the axis ticks.

Pan and zoom after adding the mark. If it stays fixed while the axes move, the renderer is using screen coordinates that were calculated before the viewport changed.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `data` | CartesianPoint[] | Observations used for scales, selection and hover. |
| `numericData` | NumericSeriesData | Supply numeric columns instead of `data` for large series. |
| `paint` | function | Receives a `CustomSeriesFrame`. Draw from `start` inclusive to `end` exclusive. |
| `yAxis` | string | Selects the left or right Y scale. |
| `color` | string | Use a theme token such as `var(--chart-accent)`. |

## Coordinates and interaction

`layout.xScale.toPixel(xValues[i])` and `yScale.toPixel(yValues[i])` project observations onto the current view. Skip nonfinite values in sparse series. Use the supplied `yScale` for secondary-axis series. The hit targets remain the data points, so a painted band does not add an extra tooltip.

To add a layer across multiple series, use [custom painting](./custom-painting.md).
