---
title: Candlesticks
description: Plot open, high, low, and close prices from a bounded stream.
---
[//]: # "Shows how to plot open, high, low, and close prices from a bounded stream."


## Preview

Drag the plot to pan. Drag or scroll over the time axis to change the time range, or use the arrow keys to read prices. **Volume overlay** draws volume at the bottom of the same price plot. In **Props**, switch to OHLC bars or move and reverse the scales. The feed uses simulated five-minute bars.

::example{#candles}

## Update a live series

Use epoch milliseconds for `time` and configure axis labels with `Intl.DateTimeFormat` options. Bind a `DataWindow` to append completed bars and use `updateLast` to revise a forming bar. The window evicts the oldest observation when it reaches capacity.

Use `groupOhlc` from `@fae-suite/charts-cartesian/ohlc` to group chronological bars into fixed-duration buckets.

## Update the open candle and append the next one

Use one timestamp per interval and supply open, high, low and close for that interval. During a stream, replace the values for the open interval as trades arrive. Append only when the timestamp advances.

A candle should have `low ≤ open, close ≤ high`. With the demo running, watch one candle change shape before a new candle appears. If candles overlap, check for mixed timestamp units or duplicate intervals.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `series[].data` | OhlcPoint[] | Bars with timestamps and open, high, low, and close prices. |
| `series[].data[].volume` | number | Optional traded volume for the observation. |
| `series[].volume.heightRatio` | number | Fraction of the price plot available to volume bars. Set `series[].volume` to enable them. |
| `series[].upColor / downColor` | string | Body and wick colors for rising and falling candles. |
| `series[].barWidthRatio` | number | Width as a fraction of bar spacing. Defaults to `--chart-candle-width-ratio`. |
| `series[].type` | candlestick or ohlc | Filled candle bodies or OHLC bars with open and close ticks. |
| `series[].candleStyle` | `{ radius, wickWidth, bodyStrokeWidth }` | Optional mark overrides. The body radius defaults to `--chart-mark-radius`. |
| `yAxis.position` | left or right | Positions the primary price scale. |
| `xAxis.position` | top or bottom | Positions the time scale. |
| `xAxis.reverse` / `yAxis.reverse` | boolean | Reverses the direction of the corresponding scale. |
| `showCrosshair` | boolean | Shows the crosshair while keeping the price marker and feed independent. |
| `showCrosshairLabels` | boolean | Draws time and price badges for pointer and keyboard navigation. |
| `crosshair` | `{ horizontal, xLabel, yLabel }` | Controls individual crosshair lines and badges. Linked panes can each display their own labels. |
| `xAxis.labels` | boolean | Controls time tick labels on the price chart. |
| `xAxis.followLatest` | boolean | Keeps the viewport tied to advancing live data. |
| `showGrid` | boolean | Toggles grid lines behind the candle series. |

**Candle corners** sets the rounding of candle bodies and volume bars in pixels. The chart frame and axis badge corners follow the app theme.
