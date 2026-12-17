---
title: Heatmap
description: Show how support volume varies across weekdays and time slots.
---
[//]: # "Shows how to show how support volume varies across weekdays and time slots."


## Preview

Hover a cell to read the weekday, time, and request count. The color scale runs from 0 to 100 requests.

::example{#heatmap}

## Shape the data

Provide categories for both axes. Each cell references the category positions with `xIndex` and `yIndex` and supplies a numeric `value`. Set the color scale bounds and order its colors from low to high. Use the optional `data` field to keep application metadata on a cell.

## Decide what one cell represents

Define the axes and aggregation before choosing the ramp. For support volume, use one cell per weekday and time slot and aggregate requests into those buckets. Keep the mapping from cell indices to labels with the data.

Hover a known busy bucket to check orientation and value. If the chart looks uniform, check the range of cell values and whether a single outlier stretches the color scale.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `xAxis / yAxis` | HeatmapCategoryAxisOptions | Ordered category labels for each dimension. |
| `cells` | HeatmapCell[] | Indexed cells with a value and optional attached data. |
| `colorScale` | HeatmapColorScaleOptions | Min, max, low-to-high color stops, and the optional legend. |

Set `colorScale.legend` to `true` to show the gradient below the plot. Use `{ label: 'Requests' }` to give the scale a label. Hover over the gradient to see the corresponding value and fade cells outside that value band. Moving the pointer away restores the full heatmap.
| `cell.radius` | number | Radius of each heatmap cell in CSS pixels. |
| `showCrosshair` | boolean | Draws a crosshair through the center of the active cell. |
| `showCrosshairLabels` | boolean | Shows the active row and column labels when the crosshair is visible. |
