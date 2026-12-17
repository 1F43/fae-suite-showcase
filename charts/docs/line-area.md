---
title: Line
description: Compare incoming requests with a baseline using two numeric series.
---
[//]: # "Shows how to compare incoming requests with a baseline using two numeric series."


## Preview

Use the legend to show or hide a series. Drag to pan, scroll over the plot to zoom, or focus the chart and use the arrow keys to read individual observations.

::example{#line}

## Numeric series

Supply `{ x, y }` observations or sorted numeric columns through `numericData`. Use `interpolation` for curved or stepped lines and `yAxisRight` for a secondary scale.

Import `@fae-suite/charts-cartesian/tooltip.css` for the native legend and tooltips. Call `chart.setOptions(next)` when you have a new snapshot.

## Align series on a common clock

Use the same numeric X units for observed and reference values. One series can have fewer samples when its measurements come less often. Keep each series ordered and use the crosshair to compare values near a known timestamp.

If one line appears compressed at the edge, check for seconds in one series and milliseconds in the other. Choose the visible window after you normalize the units.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `crosshair.snap` | boolean | Follows the nearest plotted point or stack boundary. Set to `false` to read the pointer height. |
| `series[].interpolation` | string | Choose `smooth` (default), `linear`, `step-before`, `step-middle`, or `step-after`. Smooth joins the same samples with a curve. |
| `series` | CartesianSeries[] | Named series with numeric data and styles. |
| `legend` | boolean | Shows controls that toggle each series. |
| `series[].lineDash` | number[] | Dash lengths for a stroke. |
| `interaction.pan / zoom` | boolean | Enables dragging and wheel zoom. |
