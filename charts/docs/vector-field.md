---
title: Vector field
description: Explore direction and strength in three dimensions.
---
[//]: # "Shows how to visualize the direction and strength of a three-dimensional vector field."


## Preview

Provide an origin `{ x, y, z }` and `vector: [dx, dy, dz]` for each arrow. The camera projects both ends. Hover an origin for its vector components.

::example{#vector-field}

## Keep vectors and positions in one coordinate system

Give each sample a position and a direction vector in consistent units. Normalize lengths only when direction is the intended comparison, since doing so removes magnitude from the mark.

If an axis appears reversed, inspect a vector with only one nonzero component. Test it before passing a dense field to the renderer.

## Props

Import `vectorFieldSeries` from `@fae-suite/charts-spatial` and pass the result to `createSpatialChart`.

| Prop | Type | Description |
| --- | --- | --- |
| `showGrid` | `boolean` | Show the reference grid independently of the axes. |
| `showAxes` | `boolean` | Show the three axes, titles and tick labels. |
| `legend` | `boolean` | Show an interactive series legend. |
| `tooltip` | `ChartTooltipOptions` | Set to false to hide hover details. |
| `xAxis, yAxis, zAxis` | `SpatialAxisOptions` | Define the domain, title, tick count and formatter per axis. |
| `scale` | number | Multiplier for displacement in data units. |
| `arrowSize` | number | Arrowhead length in pixels, limited by projected length. |
| `lineWidth` | number | Shaft thickness. Defaults to the chart line width. |
| `color` | string | Overrides `--chart-spatial-vector`. |
| `camera` | object | Sets azimuth, elevation and distance on the chart. |
| `interaction` | object | Toggle drag and zoom independently. |

Drag to rotate, Shift-drag to pan, and scroll to zoom. With the chart focused, use the arrow keys to rotate and Home to reset. Brush and lasso select projected samples.
