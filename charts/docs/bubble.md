---
title: Bubble
description: Compare X and Y values while showing a third value as bubble area.
---
[//]: # "Shows how to compare X and Y values while showing a third value as bubble area."


## Preview

Use X and Y to position each observation and a nonnegative size to encode a third measurement. Reduce `maxRadius` if bubbles overlap. Keep a common size scale when comparing datasets.

::example{#bubble}

## Choose a common size unit

Use the same third measurement in every series, such as total tickets. Keep size values nonnegative and explain the unit next to the chart. If size carries no information, a [scatter plot](./scatter.md) makes the positions easier to read.

Hover two points with similar x and y values to compare their underlying sizes. If one point dominates the view, inspect the size distribution before reducing the marker scale.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `points` | BubblePoint[] | X, Y, and nonnegative size for each point. |
| `options.maxRadius` | number | Caps the radius in CSS pixels. |
| `options.maxSize` | number | The data size that maps to the maximum radius. |
