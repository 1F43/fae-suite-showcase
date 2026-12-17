---
title: Radar
description: Compare two teams across five performance dimensions.
---
[//]: # "Shows how to compare two teams across five performance dimensions."


## Preview

Define dimensions first and supply each profile in that order. Set bounds for dimensions that use different units. Keep those bounds fixed as the records change so the profile shapes remain comparable.

::example{#radar}

## Compare dimensions on a common scale

Use matching category order and normalize measurements to the same scale before drawing two profiles. Show the original units in the surrounding table when dimensions such as quality and response time start in different units.

Check the values on individual spokes. Similar overall shapes can still hide an important difference on one axis.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `axes` | RadarDimension[] | Dimensions with names and optional value bounds. |
| `profiles` | RadarSeries[] | One named value array per profile, ordered by dimension. |
