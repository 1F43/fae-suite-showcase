---
title: Baseline
description: Distinguish measurements above and below a target.
---
[//]: # "Shows readers how to use baseline with guidance on make the target explicit."


## Preview

Keep the reference and observations in the same units. Change the baseline to see where the line crosses it, then compare linear and curved interpolation near the crossing.

::example{#baseline}

## Make the target explicit

Use the target as the baseline. For a target of 50, observations at 42 and 63 should appear on opposite sides of it. Label the target in the surrounding text or tooltip so readers can tell what the two colors represent.

If the series never changes color, check that the baseline is inside the displayed Y range and that the samples cross it. Keep the target in the same units as the series.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `crosshair.snap` | boolean | Follows the nearest plotted point or stack boundary. Set to `false` to read the pointer height. |
| `options.interpolation` | string | Choose `smooth` (default), `linear`, `step-before`, `step-middle`, or `step-after`. Smooth joins the same samples with a curve. |
| `points` | Array of [x, y] pairs | Ordered observations along the horizontal axis. |
| `baseline` | number | The threshold separating positive and negative areas. |
| `options.above / below` | string | Colors for values on either side of the threshold. |
