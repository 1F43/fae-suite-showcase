---
title: 3D bubble
description: Encode a fourth measurement in the area of each projected bubble.
---
[//]: # "Shows readers how to use bubble 3d with guidance on compare size at a fixed viewing angle."


## Preview

Drag to rotate. Shift-drag to pan. Hover a bubble to read its coordinates and magnitude.

::example{#bubble-3d}

## Compare size at a fixed viewing angle

Give each observation three coordinates and a nonnegative size. Start with a few points of known size so you can verify the scale. Rotate the camera to separate points that overlap in the default projection.

Use consistent size units across groups. If a point seems missing, rotate the plot and check its opacity and size before changing the axes.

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
| `type` | `bubble` | Uses the same camera and axes as spatial scatter. |
| `data` | array | Each point has `x`, `y`, `z` and a nonnegative `magnitude`. |
| `pointSize` | number | Diameter at magnitude 1. The diameter doubles when the magnitude quadruples. |
| `color` | string | Optional series color. |
