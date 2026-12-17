---
title: Spatial scatter
description: Explore two synthetic calibration scans in three dimensions.
---
[//]: # "Shows how to explore two synthetic calibration scans in three dimensions."


## Preview

Drag to rotate. Right-drag or Shift-drag to pan. Scroll or middle-drag to zoom. On touchscreens, drag with one finger to rotate or use two fingers to pan and pinch. Hover a point to inspect its coordinates.

With the plot focused, use the arrow keys to rotate, Shift + arrows to pan, and + or − to zoom. Press Home or double-click to reset the camera.

::example{#spatial}

## Set the camera

Supply `{ x, y, z }` observations for each scatter series. Use `setCamera` to change rotation, tilt, or distance. The standalone chart uses Canvas 2D. The same package entry exports a WebGL 2 renderer for applications that manage their own GPU surface.

## Read the view from more than one angle

Use one coordinate system across spatial series. Rotate and zoom before interpreting an overlap because points at different depths can project to the same place on screen.

Check the scale of each axis against the underlying units. If one scan appears flattened, confirm that its input ranges and axis limits are comparable.

## Props

Use `--chart-spatial-padding` to inset the projection and `--chart-spatial-camera-distance` to set the initial distance when the camera omits it. Axis lines, grid lines, tick labels, and titles follow the chart theme. Override them with `--chart-spatial-axis`, `--chart-spatial-grid`, `--chart-spatial-tick-text`, and `--chart-spatial-axis-title`.

| Prop | Type | Description |
| --- | --- | --- |
| `showGrid` | `boolean` | Show the reference grid independently of the axes. |
| `showAxes` | `boolean` | Show the three axes, titles and tick labels. |
| `tooltip` | `ChartTooltipOptions` | Set to false to hide hover details. |
| `xAxis, yAxis, zAxis` | `SpatialAxisOptions` | Define the domain, title, tick count and formatter per axis. |
| `series` | SpatialScatterSeries[] | Named groups of X, Y, and Z points. |
| `legend` | boolean | Give each scan a palette color and a legend button that toggles the series. |
| `series[].color` | string | Optional scan color. Omit both `legend` and `color` to map the point palette to elevation. |
| `xAxis / yAxis / zAxis` | SpatialAxisOptions | Independent labels, bounds, and formatting. |
| `camera` | { azimuth, elevation, distance } | The camera position and distance. |
| `onCameraChange` | function | Reads the current camera after rotation, panning, or zoom. |
| `interaction` | `{ pan?: boolean, zoom?: boolean }` | Enables drag and zoom gestures independently. Both are enabled by default. |
