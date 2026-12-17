---
title: Volume rendering
description: Inspect the interior of a scalar field by blending translucent samples in depth order.
---
[//]: # "Shows how to inspect a scalar field by rendering translucent samples in depth order."


## Preview

Supply a `ScalarGrid` with ascending `x`, `y`, `z` arrays and flat `values`. X varies fastest, followed by Y and Z. Increase the threshold to reveal dense regions. By default, WebGL2 integrates a trilinearly sampled 3D texture from front to back and stops when the accumulated opacity is nearly opaque. The GPU path normalizes the grid to an 8-bit texture. A grid with irregular spacing, a texture exceeding the device limit or an unavailable WebGL2 context uses depth-sorted voxel blending.

Set `renderer` to `'voxels'` to force the fallback or `'auto'` or `'gpu'` to prefer ray marching. Read `chart.model.getVolumeBackend()` after painting to check the active renderer. Ray steps affect GPU quality. Voxel radius affects the fallback.

::example{#volume}

## Dial in opacity before changing the data

Use a field with known dimensions and a color or opacity mapping that exposes the range you care about. Lower the opacity of surrounding material to make high-value features inside the field visible.

Rotate the camera to check whether a feature is truly inside the field. If the volume looks opaque everywhere, inspect the opacity mapping before increasing the field resolution.

## Props

Import `volumeSeries` from `@fae-suite/charts-spatial` and pass the result to `createSpatialChart`.

| Prop | Type | Description |
| --- | --- | --- |
| `renderer` | `string` | Automatic GPU selection, GPU preference or explicit voxel blending. |
| `raySteps` | `number` | Ray samples per axis. Defaults to `--chart-spatial-ray-steps`. |
| `lowColor` | `string` | Gradient color at the lower end. |
| `showGrid` | `boolean` | Show the reference grid independently of the axes. |
| `showAxes` | `boolean` | Show the three axes, titles and tick labels. |
| `legend` | `boolean` | Show an interactive series legend. |
| `tooltip` | `ChartTooltipOptions` | Set to false to hide hover details. |
| `xAxis, yAxis, zAxis` | `SpatialAxisOptions` | Define the domain, title, tick count and formatter per axis. |
| `threshold` | number | Hide samples below this value. |
| `opacity` | number | Peak opacity from 0 to 1. Defaults to `--chart-spatial-volume-opacity`. |
| `radiusScale` | number | Projected voxel radius in cell units. Defaults to `--chart-spatial-voxel-radius`. |
| `color` | string | Overrides the high end of the `--chart-spatial-volume-low` to `--chart-spatial-volume-high` ramp. |
| `camera` | object | Sets azimuth, elevation and distance on the chart. |
| `interaction` | object | Toggle drag and zoom independently. |

Drag to rotate, Shift-drag to pan, and scroll to zoom. With the chart focused, use the arrow keys to rotate and Home to reset. Brush and lasso select projected samples.
