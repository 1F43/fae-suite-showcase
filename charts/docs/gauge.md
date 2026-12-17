---
title: Gauge
description: Show one reading on a bounded scale.
---
[//]: # "The gauge shows a reading, its unit, and its position in the range."


The gauge shows a reading, its unit, and its position in the range. The needle is optional.

::example{#gauge}

## Choose a range before styling thresholds

A reading of 72 on a 0–100 range should land around three quarters of the scale. Keep thresholds and readings in the same unit, and make the current numeric reading available as text.

If the needle stays at an end, check the incoming units and range bounds. Use a [line chart](./line-area.md) when readers also need recent history.

## Props

| Property | Type | Description |
| --- | --- | --- |
| `min` / `max` | `number` | Bounds for the reading. Defaults to 0 and 100. |
| `unit` | `string` | Suffix shown beside the value. |
| `divisions` | `number` | Number of equal intervals on the scale. Defaults to 5. |
| `showNeedle` | `boolean` | Shows the needle. Defaults to `true`. |
