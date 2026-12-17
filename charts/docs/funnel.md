---
title: Funnel
description: Compare counts across the stages of a process.
---
[//]: # "Shows how to compare counts across the stages of a process."


## Preview

Stage corners inherit `--chart-mark-radius`. Set it to zero for straight edges.

::example{#funnel}

## Compare counts from the same cohort

Keep stage labels in process order and count the same group of entrants at each step. Put stages such as Started, Reviewed, and Finished in that order even when one count matches the previous stage.

If a later count increases, check whether new entrants can join at that stage. Use a [Sankey](./sankey.md) when tracking branches or returns matters.

## Props

| Property | Type | Description |
| --- | --- | --- |
| `stages` | `readonly FunnelStage[]` | Named stages with nonnegative counts and optional theme colors. |
| `order` | `'input' \| 'ascending' \| 'descending'` | Stage order. The default preserves input order. |
| `orientation` | `'vertical' \| 'horizontal'` | Direction in which the stages are drawn. |
| `gap` | `number` | Space between stages in CSS pixels. |
| `showLabels` | `boolean` | Show the stage name and count. |
