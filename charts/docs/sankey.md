---
title: Sankey
description: Trace weighted flows between stages.
---
[//]: # "Hover a node to highlight the flows connected to it."


## Preview

Hover a node to highlight the flows connected to it. Drag nodes to adjust their placement.

::example{#sankey}

## Supply weighted links between known nodes

Give each node a stable ID and each link a source, target, and weight in the same unit. Start with one verified path and confirm that the thickest link corresponds to the largest number.

If a node has no links, check whether the link references its ID or only its display label. Explain any stage where the input and output totals differ.

## Props

| Property | Type | Description |
| --- | --- | --- |
| `nodes` | `readonly SankeyNode[]` | Distinct named nodes with optional theme colors. |
| `links` | `readonly SankeyLink[]` | Directed links between named nodes with positive values. Cycles are invalid. |
| `orientation` | `'horizontal' \| 'vertical'` | Direction of the flow. |
| `align` | `'left' \| 'right' \| 'justify'` | Positions nodes along the flow direction. |
| `nodeGap` | `number` | Space between nodes in CSS pixels. |
| `showLabels` | `boolean` | Shows the names of nodes. |
| `roam` | `boolean` | Enables panning and zooming the flow diagram. |
