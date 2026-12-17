---
title: Range band
description: Show upper and lower bounds around a demand forecast.
---
[//]: # "Shows how to show upper and lower bounds around a demand forecast."


## Preview

Align upper and lower values to the same set of samples. Use linear interpolation for straight segments between observations. Snap the crosshair to a boundary to inspect the range at a specific point.

::example{#range-band}

## Check the bounds before drawing

For each X value, pair a lower and upper estimate from the same calculation. Maintain sample order and keep the forecast line on the same X scale if you display it with the band.

If the ribbon folds over, inspect records with an upper bound below the lower bound or duplicate X values. If a bound is missing, handle the gap in the data before drawing the band.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `crosshair.snap` | boolean | Follows the nearest plotted point or stack boundary. Set to `false` to read the pointer height. |
| `options.interpolation` | string | Choose `smooth` (default), `linear`, `step-before`, `step-middle`, or `step-after`. Smooth joins the same samples with a curve. |
| `data` | RangeSample[] | Each X coordinate and its lower and upper bounds. |
| `options.color` | string | Sets the fill and edge color. |
| `options.opacity` | number | Sets the fill opacity. |
