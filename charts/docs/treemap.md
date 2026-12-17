---
title: Treemap
description: Compare hierarchical values by area.
---
[//]: # "Click a branch to see its children."


## Preview

Click a branch to see its children. Use the breadcrumb to go back up the tree.

::example{#treemap}

## Preserve the hierarchy when updating values

Use stable node identities when categories change size. Let leaf values describe comparable quantities, and keep parent relationships available so users can tell which branch a rectangle belongs to.

Check that a known largest leaf receives a correspondingly large rectangle. If labels disappear on small tiles, inspect the item with a tooltip or summarize small values nearby.

## Props

| Property | Type | Description |
| --- | --- | --- |
| `nodes` | `readonly HierarchyNode[]` | Nested named nodes. Leaves have nonnegative values, and branches can derive a value from their children. |
| `visibleDepth` | `number` | Limits the displayed depth until a branch is opened. |
| `gap` | `number` | Space between tiles in CSS pixels. |
| `showLabels` | `boolean` | Shows labels on tiles and group headers. |
| `drillDown` | `boolean` | Enables branch navigation and the breadcrumb. |
