---
title: Custom painting
description: Draw a target zone, annotation or overlay in the chart render pass.
---
[//]: # "Shows how to draw a target zone, annotation or overlay in the chart render pass."


## Preview

Change **Target** in Props, then zoom or reverse the Y axis. The shaded tolerance corridor follows the scale and changes width along the signal.

::example{#custom-painting}

## Keep an overlay anchored to its data

For a target band, store the lower and upper limits in the same units as the Y axis and convert them during drawing. Use a stroke or translucent fill that leaves plotted marks readable.

Zoom and resize the preview to confirm the band still starts and ends at the same values. Isolate your drawing state so a clip, alpha, or stroke change cannot affect the series drawn after it.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `paintBackground` | function | Runs after the grid and before series. |
| `paintOverlay` | function | Runs after series and before marker lines. |
| `context` | RenderContext | Draw paths, circles, rounded rectangles, lines and text. |
| `layout` | CartesianLayout | Gives the plot edges and current scales. |
| `metrics` | ChartMetrics | Supplies theme measurements for strokes, points and spacing. |
| `radius` | number | Resolved chart mark radius in CSS pixels. |

## Painting lifecycle

Each callback receives a `CartesianPaintFrame`. The renderer clips drawing to the plot and restores the graphics state afterward. Use CSS pixels. The renderer handles pixel density. Keep the callback synchronous and use `chart.invalidate()` after changes to external state. For an interactive series with its own observations, use [custom charts](./custom-chart.md).
