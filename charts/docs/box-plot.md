---
title: Box plot
description: Compare median wait times, spreads, and outliers across queues.
---
[//]: # "Shows how to compare queue medians, spreads, and outliers with box plots."


## Preview

Pass raw observations to `summarizeBox` or supply `BoxSummary` objects for precomputed results. Compare medians and box heights on the same scale. Keep outliers separate from the whisker endpoints to show those observations individually.

::example{#box-plot}

## Prepare a comparable summary for each queue

Choose one quartile convention across all categories. Supply the median and quartiles in ascending order, and include observations outside the whiskers as a separate outlier list when you want readers to see them.

Try a category with many long waits. The median should stay inside the box, and the long waits should appear beyond the upper whisker. If the box collapses to a line, first check whether the two quartiles are actually equal.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `groups` | BoxSummary[] | A named five-number summary and optional outliers per group. |
| `summarizeBox samples` | number[] | Raw values used to compute quartiles and whiskers. |
| `horizontal` | boolean | Draws the value axis horizontally. |
