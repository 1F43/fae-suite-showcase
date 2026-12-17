---
title: Linked panes
description: Compare two measurements with different units on one timeline.
---
[//]: # "Shows how to compare two measurements with different units on one timeline."


## Preview

The upper trace shows response time in milliseconds. The lower bars show requests per second. Drag the divider to resize the panes. Pan, zoom or hover in either pane to find when the latency spike coincides with a load increase.

::example{#panes}

## Give each unit its own value axis

Place related signals with different units in separate panes while keeping the same time coordinates. Use a common X range for inspection and choose explicit heights when one signal needs more space.

Move the crosshair through a known event. It should represent the same time in both panes even though the Y values differ. If the events do not line up, compare timestamps and pane assignment.

## Props

Use `createCartesianPanes` from `@fae-suite/charts-cartesian` with a positioned host. The example uses the UI splitter. You can supply any component that publishes vertical pixel deltas.

| Prop | Type | Description |
| --- | --- | --- |
| `panes` | CartesianCanvasOptions[] | One configuration per pane. Use a common X scale type and matching units. |
| `ratios` | number[] | Initial height weights. |
| `minimumHeight` | number | Optional minimum plot height in pixels. Defaults to zero. The shared time axis stays visible when you collapse the last pane. |
| `gap` | number | Reserved divider height in pixels. |
| `cursor` | boolean | Link cursor readings across panes. |
| `splitter` | function | Mount a component in a divider slot and return its disposer. |

Call `view.setPane(index, options)` to update one pane. Use `view.stack.resize(index, pixels)` or `view.stack.reset()` to control sizing. Call `view.dispose()` on unmount.

## Pane dividers

The divider spans the plot and axis using `--chart-border`. Set `--chart-pane-divider-color` to change the band or `--chart-pane-divider-active` to change the resize highlight. The grip only appears during interaction unless you set `--chart-pane-grip-color`.
