---
title: 3D surface
description: Explore a grid of measurements as a rotatable surface.
---
[//]: # "Shows how to explore a grid of measurements as a rotatable surface."


## Preview

Drag to rotate. Right-drag or Shift-drag to pan. Scroll or middle-drag to zoom. On touchscreens, drag with one finger to rotate or use two fingers to pan and pinch. Brush and lasso select projected samples. Switch to Wireframe to inspect the mesh.

With the plot focused, use the arrow keys to rotate, Shift + arrows to pan, and + or − to zoom. Press Home or double-click to reset the camera.

::example{#surface}

## Organize heights on a regular grid

Provide an ordered grid of two coordinates and one height per point. A known peak gives you a simple way to check that rows and columns were mapped in the expected directions.

If the surface is twisted or striped, inspect the indexing order and confirm that the height array dimensions agree with the coordinate grid.

## Props

| Property | Type | Description |
| --- | --- | --- |
| `lowColor` | `string` | Gradient color at the lower end. |
| `color` | `string` | Gradient color at the upper end. |
| `mesh` | `boolean` | Overlay edges on the filled geometry. Adjust the edge weight with `--chart-spatial-mesh-opacity`. |
| `showGrid` | `boolean` | Show the reference grid independently of the axes. |
| `showAxes` | `boolean` | Show the three axes, titles and tick labels. |
| `legend` | `boolean` | Show an interactive series legend. |
| `interaction` | `ChartNavigationOptions` | Enable panning, orbit and zoom. |
| `tooltip` | `ChartTooltipOptions` | Set to false to hide hover details. |
| `xAxis, yAxis, zAxis` | `SpatialAxisOptions` | Define the domain, title, tick count and formatter per axis. |
| `grid.x` / `grid.y` | `readonly number[]` | Ascending coordinates, at least two per axis. |
| `grid.z` | `readonly (readonly (number \| null)[])[]` | One row per Y coordinate and one height per X coordinate. Use `null` for a hole. |
| `wireframe` | `boolean` | Draws the triangle edges without the height fill. |
| `showVertices` | `boolean` | Shows the grid samples as point markers. |
| `camera` | `SpatialChartOptions['camera']` | Configures the initial viewing angles and distance. |

Use `surfaceSeries()` with `createSpatialChart()` for the Canvas 2D projected mesh. Set `--chart-spatial-surface-low`, `--chart-spatial-surface-high`, and `--chart-spatial-surface-edge` to theme the height fill and wireframe.
