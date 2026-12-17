---
title: Grouped bars
description: Compare monthly online and in-store orders.
---
[//]: # "Put categories in display order and supply one value per category in each series."


## Preview

Put categories in display order and supply one value per category in each series. Use grouped bars for side-by-side comparisons, total stacking for the combined count or percent stacking to compare shares. Horizontal bars leave room for long labels.

::example{#grouped-bars}

## Align categories before comparing series

Use one ordered list of months across both channels. If April is missing from one channel, preserve its category and handle the missing value deliberately. A zero says the channel had no orders.

Check that bars for the same month are adjacent when both channels are shown. If they shift into the wrong group, compare category keys and ordering in each series.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `categories` | string[] | Ordered category labels on the horizontal axis. |
| `series` | CategorySeries[] | Values to display for each channel, aligned by category. |
| `options.horizontal` | boolean | Switches the category axis to the vertical side. |
