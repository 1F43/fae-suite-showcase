---
title: 3D columns
description: Compare values across two independent coordinates.
---
[//]: # "Shows how to compare values across two independent coordinates."


## Preview

Pass `{ x, y, z }` observations. The chart measures column spacing in data coordinates. Hover a face to inspect its value.

::example{#columns-3d}

## Use a consistent base level

Put comparable measurements on the same pair of spatial coordinates and give each bar a common value baseline. Compare values along one row of the coordinate grid, then rotate the camera to reveal the columns behind it.

Leave missing measurements out or represent them explicitly in surrounding notes. A zero-height bar implies a measured zero.

## Props

Import `columnSeries` from `@fae-suite/charts-spatial` and pass the result to `createSpatialChart`.

| Prop | Type | Description |
| --- | --- | --- |
| `mesh` | `boolean` | Overlay edges on the filled geometry. Adjust the edge weight with `--chart-spatial-mesh-opacity`. |
| `showGrid` | `boolean` | Show the reference grid independently of the axes. |
| `showAxes` | `boolean` | Show the three axes, titles and tick labels. |
| `legend` | `boolean` | Show an interactive series legend. |
| `tooltip` | `ChartTooltipOptions` | Set to false to hide hover details. |
| `xAxis, yAxis, zAxis` | `SpatialAxisOptions` | Define the domain, title, tick count and formatter per axis. |
| `baseline` | number | Height from which columns extend. Defaults to zero. |
| `widthRatio` | number | Fraction of the nearest spacing used for each column. |
| `color` | string | Overrides `--chart-spatial-column`. Corners use `--chart-mark-radius`. |
| `camera` | object | Sets azimuth, elevation and distance on the chart. |
| `interaction` | object | Toggle drag and zoom independently. |

Drag to rotate, Shift-drag to pan, and scroll to zoom. With the chart focused, use the arrow keys to rotate and Home to reset. Brush and lasso select projected samples.
