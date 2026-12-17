---
title: Live painting
description: See how many signal changes the browser can combine into a single chart update.
---
[//]: # "Shows readers how to use live painting with guidance on reading the counters and redraw at the display rate."


## Preview

The middle meters show the current left and right levels for each audio channel. The outer strips retain the last 180 batches. Increase **Updates per batch** to compare input throughput with the cost of drawing the same number of channels.

::example{#live-painting}

## Reading the counters

- **Updates/s** counts individual simulated channel changes. Several can affect the same channel in a batch.
- **Paints/s** counts custom paint callbacks. The browser may combine invalidations before it draws.
- **ms/paint** measures the CPU time spent in the custom drawing callback. It excludes data generation, layout, GPU completion and display latency.

## Redraw at the display rate

Let measurements update independently of rendering. Keep the latest values or a bounded queue, then redraw through the chart's scheduled update path. This lets bursts of data arrive between frames without queuing a repaint for every record.

Watch the update and render counts in the example. If memory keeps rising when the view is hidden, inspect retained samples and stop the producer when the view is disposed.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `run` | boolean | Pause or resume the signal. Hidden previews suspend automatically. |
| `channels` | number | Resize the working arrays and clear the history. |
| `batch` | number | Changes processed before requesting a paint. |
| `speed` | number | Maximum batches per second, limited by the display frame rate. |

The example reuses a typed array and a circular raster. Each batch writes a single column and calls `chart.invalidate()` once.
