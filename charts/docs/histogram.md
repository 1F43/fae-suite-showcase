---
title: Histogram
description: See how response times are distributed across eight bins.
---
[//]: # "Shows readers how to use histogram with guidance on choose bins that answer the question."


## Preview

Use `binSamples` to group observations into intervals. A count lets the helper choose boundaries. Pass explicit edges to compare two populations in identical intervals. Try several bin widths to see how the grouping affects visible peaks.

::example{#histogram}

## Choose bins that answer the question

Start with common bin boundaries when comparing response times from two periods. Verify the total count across bins against the number of valid measurements, and label the unit on the horizontal axis.

Try fewer or wider bins if adjacent bars are mostly empty. Try more if a single wide bar hides a cluster you need to investigate.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `bins` | HistogramBin[] | Lower bound, upper bound, and value for each bin. |
| `binSamples edges` | number or number[] | Controls the bin count or supplies explicit boundaries. |
| `binSamples density` | boolean | Shows probability density instead of sample counts. |
