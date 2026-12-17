---
title: Violin
description: Compare estimated distributions across groups.
---
[//]: # "Shows how to compare estimated distributions across groups."


## Preview

The width shows the estimated density within each group. Hover a group to see its median and sample count. Use the drag tools to zoom or select plotted marks.

::example{#violin}

## Keep the density settings comparable

Use the same smoothing and value range when comparing groups. Small samples can create uneven shapes, so make sample counts or the underlying measurements available alongside the estimate.

A wide part of the violin indicates greater estimated density at that value. If a group has too few observations to interpret, use a [box plot](./box-plot.md) or show the sample points directly.

## Props

| Property | Type | Description |
| --- | --- | --- |
| `groups` | `readonly ViolinGroup[]` | Distinct named groups of finite samples. |
| `bandwidth` | `number` | Positive Gaussian bandwidth. The demo's Auto setting derives it per group. |
| `resolution` | `number` | Between 8 and 256 sampling steps for the density outline. |
| `horizontal` | `boolean` | Places the numeric scale horizontally. |
| `trim` | `boolean` | Ends the outline at the observed sample limits. |
| `showMedian` | `boolean` | Shows the median mark. |
| `widthRatio` | `number` | Fraction of a category occupied by the violin at its widest. |
