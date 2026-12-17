---
title: Isosurface
description: Trace a constant value through a three-dimensional scalar field.
---
[//]: # "Shows readers how to use isosurface with guidance on pick a value inside the field."


## Preview

Use the same [scalar grid](./volume.md) as volume rendering. The builder splits grid cells into tetrahedra, interpolates edge crossings and shares vertices between neighboring triangles. Rebuild the series after changing the level.

::example{#isosurface}

## Pick a value inside the field

Submit a scalar at each position in the field grid and choose a surface level within the sampled range. Rotate the example to see that the surface represents one value, even when its shape bends in three dimensions.

If a threshold produces no surface, confirm that neighboring samples straddle it and that the coordinate shape matches the number of values.

## Props

Import `isosurfaceSeries` from `@fae-suite/charts-spatial` and pass the result to `createSpatialChart`.

| Prop | Type | Description |
| --- | --- | --- |
| `lowColor` | `string` | Gradient color at the lower end. |
| `mesh` | `boolean` | Overlay edges on the filled geometry. Adjust the edge weight with `--chart-spatial-mesh-opacity`. |
| `showGrid` | `boolean` | Show the reference grid independently of the axes. |
| `showAxes` | `boolean` | Show the three axes, titles and tick labels. |
| `legend` | `boolean` | Show an interactive series legend. |
| `tooltip` | `ChartTooltipOptions` | Set to false to hide hover details. |
| `xAxis, yAxis, zAxis` | `SpatialAxisOptions` | Define the domain, title, tick count and formatter per axis. |
| `level` | number | Fourth argument. The value at the surface boundary. |
| `wireframe` | boolean | Display mesh edges using `--chart-spatial-surface-edge`. |
| `showVertices` | boolean | Show the computed intersections. |
| `color` | string | Override the high end of the surface shading ramp. |
| `camera` | object | Sets azimuth, elevation and distance on the chart. |
| `interaction` | object | Toggle drag and zoom independently. |

Drag to rotate, Shift-drag to pan, and scroll to zoom. With the chart focused, use the arrow keys to rotate and Home to reset. Brush and lasso select projected samples.
