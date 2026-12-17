---
title: Polar area
description: Compare session counts by time of day.
---
[//]: # "Shows how to compare session counts by time of day."


## Preview

Supply one named sector per category. The radius encodes its value. Keep the same category order across related views and assign a slice color when a category should retain its identity after sorting.

::example{#polar-area}

## Keep angular buckets in a known order

Use one bucket per interval and preserve their natural order around the circle. For hourly activity, keep midnight and noon at consistent angles across all comparisons.

Explain the magnitude encoding next to the plot. If a gap shifts the remaining labels, insert the missing bucket deliberately instead of reordering the available values.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `data` | Slice[] | Named sectors with a numeric radius value. |
| `data[].color` | string | Sets the color of a single sector. |
