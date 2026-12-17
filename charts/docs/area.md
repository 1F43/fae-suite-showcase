---
title: Area
description: Fill the space below a numeric series to show how request volume changes over time.
---
[//]: # "Shows readers how to use area with guidance on choose where the fill starts."


## Preview

Supply measurements in increasing X order. Set `area.baseline` to zero to show magnitude or use `domain-min` to fill to the bottom of the visible range. Change the fill in Props and inspect the resulting series in `chart.ts`.

::example{#area}

## Choose where the fill starts

For request counts, use a zero baseline so the filled height represents the total count. Use `domain-min` for a closer look at a narrow band after the reader already knows the scale. With stepped data, choose a step interpolation if each sample remains valid until the next observation.

If the fill appears solid across the whole height, compare the baseline with the visible Y range. Keep the line legible when the fill uses an opaque color.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `area.fill` | `RenderPaint` | A solid CSS color or a linear gradient with color stops. |
| `crosshair.snap` | boolean | Follows the nearest plotted point or stack boundary. Set to `false` to read the pointer height. |
| `series[].interpolation` | string | Choose `smooth` (default), `linear`, `step-before`, `step-middle`, or `step-after`. Smooth joins the same samples with a curve. |
| `series[].data` | CartesianPoint[] | Numeric `{ x, y }` observations. |
| `series[].area.baseline` | number or domain-min | Defines the lower edge of the fill. |
| `series[].area.fill` | string or RenderLinearGradient | Optional color or gradient. Defaults to the series color with `--chart-area-opacity`. |
| `showGrid` | boolean | Toggles the grid behind the series. |
