---
title: Sunburst
description: Show parts of a hierarchy in concentric rings.
---
[//]: # "Shows how to show parts of a hierarchy in concentric rings."


## Preview

Click a branch to focus its part of the tree. Click the center to go back up.

::example{#sunburst}

## Keep parent and child values consistent

Supply a tree in which every item belongs to one parent. Decide how the root total is derived and avoid counting a value both in an explicit parent total and again as a child contribution.

Hover from an inner segment to its outer segment to trace that branch. Use a [treemap](./treemap.md) if leaf labels need more rectangular space.

## Props

| Property | Type | Description |
| --- | --- | --- |
| `nodes` | `readonly HierarchyNode[]` | Nested nodes shared with Treemap. |
| `innerRadius` | `number` | Center opening as a percentage. |
| `showLabels` | `boolean` | Shows the names of sectors. |
| `drillDown` | `boolean` | Lets readers focus a branch. |
| `clockwise` | `boolean` | Sets the direction of the rings. |
