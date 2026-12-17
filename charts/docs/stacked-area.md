---
title: Percent stacked area
description: See how the share of online and in-store orders changes over time.
---
[//]: # "Shows readers how to use stacked area with guidance on align samples before stacking."


## Preview

Keep the values for all channels aligned by category. Enable normalization to compare shares when totals vary. Turn it off to see whether a change in share coincides with a change in total volume.

::example{#stacked-area}

## Align samples before stacking

Keep categories in the same series order. At a shared X coordinate the top edge should equal the sum of the contributions there, or the normalized total when comparing proportions.

Check one known timestamp in the source data. If the total is right but the bands change order unexpectedly, check that series IDs and ordering stay stable during updates.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `crosshair.snap` | boolean | Follows the nearest plotted point or stack boundary. Set to `false` to read the pointer height. |
| `options.interpolation` | string | Choose `smooth` (default), `linear`, `step-before`, `step-middle`, or `step-after`. Smooth joins the same samples with a curve. |
| `categories` | string[] | Ordered periods for the area chart. |
| `series` | CategorySeries[] | Values assigned to each category and channel. |
| `options.kind` | area | Draws an area for each series. |
| `options.stacking` | percent | Normalizes each category to a 100% share. |
