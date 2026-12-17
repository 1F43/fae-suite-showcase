---
title: Doughnut
description: Compare the share of orders from four sales regions.
---
[//]: # "Shows how to compare the share of orders from four sales regions."


## Preview

Use one named slice per part of a total. Set the opening to zero for a pie. If small slices are hard to compare, reduce the gap and inspect the values in the tooltip.

::example{#doughnut}

## Make the denominator clear

Use a single total and distinct categories that form parts of it. If some values are omitted or grouped under Other, explain that choice beside the chart. Compare shares from the same period.

If the slices look wrong, check that values are finite and nonnegative and that the total is greater than zero. For close comparisons across several periods, use [grouped bars](./grouped-bars.md).

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `doughnut` | `boolean` | Enables the center opening. Hide the opening to display a pie chart. |
| `data` | Slice[] | Named slices with a numeric value. |
| `options.doughnut` | boolean | Adds an opening in the center. |
| `options.radius` | number or string | Sets the inner and outer radii. |
