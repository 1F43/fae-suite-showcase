---
title: 3D line
description: Follow an ordered path through three coordinates.
---
[//]: # "Shows readers how to use line 3d with guidance on keep the order of the path."


## Preview

The path follows input order. Drag to orbit, Shift-drag to pan, and scroll to zoom. Press Home to restore the camera.

::example{#line-3d}

## Keep the order of the path

Feed samples in route or time order so connected segments represent actual movement. Put breaks in separate series when your measurements jump across a missing section.

Rotate the scene to distinguish a path crossing in projection from two points that actually meet. If the line doubles back unexpectedly, inspect ordering before changing the camera.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `showGrid` | `boolean` | Show the reference grid independently of the axes. |
| `showAxes` | `boolean` | Show the three axes, titles and tick labels. |
| `legend` | `boolean` | Show an interactive series legend. |
| `camera` | `object` | Azimuth and elevation in radians and camera distance. |
| `interaction` | `ChartNavigationOptions` | Enable panning, orbit and zoom. |
| `tooltip` | `ChartTooltipOptions` | Set to false to hide hover details. |
| `xAxis, yAxis, zAxis` | `SpatialAxisOptions` | Define the domain, title, tick count and formatter per axis. |
| `type` | `line` | Connects ordered samples in three dimensions. |
| `interpolation` | string | `smooth` by default. Use `linear` for straight segments. |
| `lineWidth` | number | Stroke width in pixels. Defaults to the chart line width. |
| `showVertices` | boolean | Marks the original samples. |
| `pointSize` | number | Diameter of sample markers in pixels. |
