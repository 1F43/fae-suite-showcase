---
title: Chart examples
description: Draw a line chart, connect it to your framework and explore the public chart libraries.
icon: ChartIcon
---
[//]: # "Shows how to draw a line chart, connect it to your framework and explore the public chart libraries."


## Get started

Use the [Charts Advanced guide](/advanced/) for private package access and build instructions.

The line chart uses Cartesian. Install Charts Core directly as well for the range navigator example on this page. The chart needs a visible container with a height when it first measures the canvas.

```sh
npm install @fae-suite/charts-cartesian @fae-suite/charts-core
```

For 3D examples, install the spatial package and use its own stylesheet. You can use it independently of the Cartesian package.

```sh
npm install @fae-suite/charts-spatial
```

Import `createSpatialChart` from `@fae-suite/charts-spatial` and load `@fae-suite/charts-spatial/styles.css`. Give the host a height before mounting. Use `setOptions` to replace the data and `dispose()` on unmount. The [spatial scatter example](./spatial.md) includes complete files and camera controls.

## Plot a series

Save this module as `chart.ts`. Each observation pairs a minute on the horizontal axis with a request count on the vertical axis. Keep the x values in order.

```ts
import { createCartesianChart } from '@fae-suite/charts-cartesian';
import '@fae-suite/charts-cartesian/tooltip.css';

export function mountChart(host: HTMLElement) {
  const chart = createCartesianChart(host, {
    accessibleLabel: 'Requests per minute',
    xAxis: { title: 'Minute' },
    yAxis: { title: 'Requests' },
    series: [{
      id: 'requests', name: 'Requests', color: '#3273dc',
      data: [{ x: 1, y: 42 }, { x: 2, y: 60 }, { x: 3, y: 51 }],
    }],
  });
  return () => chart.dispose();
}
```

## Mount the chart

For TypeScript, add `<div id="plot" style="position: relative; height: 24rem"></div>` before the script. For React or Vue, render `RequestsChart` in your page. In Angular, import `RequestsChart` into the parent and use `<requests-chart />`. For Web Components, put `<requests-chart></requests-chart>` in the page and load the module once.

```ts tab="TypeScript"
import { mountChart } from './chart';

const host = document.querySelector<HTMLElement>('#plot')!;
const dispose = mountChart(host);
```

```tsx tab="React"
import { useEffect, useRef } from 'react';
import { mountChart } from './chart';

export function RequestsChart() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => mountChart(host.current!), []);
  return <div ref={host} style={{ position: 'relative', height: '24rem' }} />;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { mountChart } from './chart';

const host = ref<HTMLDivElement>();
let dispose: (() => void) | undefined;
onMounted(() => { dispose = mountChart(host.value!); });
onBeforeUnmount(() => dispose?.());
</script>

<template><div ref="host" style="position: relative; height: 24rem"></div></template>
```

```ts tab="Angular"
import { Component, ElementRef, ViewChild } from '@angular/core';
import { mountChart } from './chart';

@Component({
  selector: 'requests-chart',
  standalone: true,
  template: '<div #host style="position: relative; height: 24rem"></div>',
})
export class RequestsChart {
  @ViewChild('host') host!: ElementRef<HTMLDivElement>;
  private dispose?: () => void;
  ngAfterViewInit() { this.dispose = mountChart(this.host.nativeElement); }
  ngOnDestroy() { this.dispose?.(); }
}
```

```ts tab="Web Components"
import { mountChart } from './chart';

class RequestsChart extends HTMLElement {
  private dispose?: () => void;
  connectedCallback() {
    this.style.cssText = 'display: block; position: relative; height: 24rem';
    this.dispose = mountChart(this);
  }
  disconnectedCallback() {
    this.dispose?.();
    this.dispose = undefined;
  }
}

customElements.define('requests-chart', RequestsChart);
```

The line should peak at 60 in minute two. To replace the data, call `chart.setOptions(next)` with the updated configuration inside the module. Keep the series ID stable. Call `dispose()` before removing the TypeScript host. The other examples connect cleanup to the view lifecycle.

## Explore the examples

In a live preview, select your framework and open the file menu. Keep `chart.ts`, `chart.css` and the supporting modules together. Replace the sample exports in `data.ts` with records of the same shape. Each framework includes an entry module and `index.html`. Use your framework’s build tool. Angular CLI injects the entry script during the build.

Canvas charts include [line](./line-area.md), [area](./area.md), [candlesticks](./candlesticks.md), [linked panes](./panes.md), [heatmaps](./heatmap.md), and [spatial scatter](./spatial.md). The canvas API supports snapshot updates, PNG export, and a `dispose()` method for teardown.

Line and area charts use smooth interpolation by default. Select **Linear** for straight segments or a step mode to show discrete changes. The original observations remain the targets for tooltips and selection.

Explore [3D lines](./line-3d.md), [bubbles](./bubble-3d.md), [columns](./columns-3d.md), [surfaces](./surface.md), [volumes](./volume.md), [isosurfaces](./isosurface.md) and [vector fields](./vector-field.md). To build your own visualization, start with [custom charts](./custom-chart.md), [custom painting](./custom-painting.md) and [live painting](./live-painting.md).

Use **Props** beside or below a preview to try its options live.

## Crosshair

Use **Crosshair** and **Crosshair labels** on axis-based previews. The lines and badges are separate from hover tooltips. Canvas charts and heatmaps use `showCrosshair` and `showCrosshairLabels`. For dashboard charts, pass `crosshair: { visible: true, labels: true }` when mounting or call `chart.setCrosshair(...)` to update it.

Set `maxDecimalPlaces` once on a Cartesian, heatmap, or spatial chart, or pass it in the settings for `mountDashboardChart`. It defaults to `2` and accepts whole numbers from `0` to `20`. It limits the default numeric text in axis labels, crosshair badges, and tooltips. Dates, categories, and custom formatters keep their own formatting. Display rounding leaves the underlying data and chart scales at full precision.

## Pan and zoom

Drag the plot to pan. Scroll or pinch over the plot to zoom horizontally. Drag or scroll on either scale to zoom that axis. Double-click the plot to restore the original range. The Cartesian and heatmap previews share these gestures and expose independent axis positions and directions under **Props**. Spatial Scatter uses its 3D camera controls.

Set `interaction: { pan: true, zoom: true }` on a canvas Cartesian chart, heatmap, or dashboard mount. Pass `pan` and `zoom` independently. Dashboard interaction manages the first Cartesian axis pair. Call `chart.resetView()` to restore the range from application code.

## Box zoom, brush and lasso

Choose **Box zoom** and drag a rectangle to zoom both Cartesian axes to it. **Brush** selects marks in a rectangle. **Lasso** selects marks inside a freehand outline. Selection uses plotted mark centers or projected samples. Escape cancels an active gesture. Spatial views offer brush and lasso with camera navigation.

Use `chart.tools.setMode('box-zoom')`, `chart.tools.setMode('brush')`, or `chart.tools.setMode('lasso')` to switch from application code. Check `chart.tools.modes` to see which tools a chart exposes. `subscribeSelection` and `getSelection()` expose selected items with their series ID, data index, and datum. Restore a saved selection with `chart.tools.setSelection(items)`. Selections follow the series ID and data index when visibility changes. Recalculate the indices if you reorder the data. `clearSelection()` clears the selection.

The **Range navigator** shows a sampled overview of the horizontal data. Use the handles to resize the visible interval, or drag the highlighted interval across the overview. Use the arrow keys for fine adjustments, Shift + arrow for larger steps, and Home or End to move to a limit. Mount it with `createRangeNavigator(container, chart.tools)` and import `@fae-suite/charts-cartesian/tooltip.css` for its styles. Use `getRange()`, `setRange(start, end)`, and `subscribeRange()` for a custom control. The window uses percentages from 0 to 100.

This example connects an existing chart to a separate navigator container. Call the returned function when unmounting the chart.

```ts
import { createRangeNavigator, type ChartInteractionTools } from '@fae-suite/charts-core/interaction';
import '@fae-suite/charts-core/chart.css';

export function mountTools(host: HTMLElement, tools: ChartInteractionTools) {
  const navigator = createRangeNavigator(host, tools);
  const stop = tools.subscribeSelection(items => {
    console.log(items.map(item => item.datum));
  });
  tools.setMode('brush');
  return () => {
    stop();
    navigator.dispose();
  };
}
```

The files below connect the requests chart and the navigator. Drag a range in the overview, then brush the main chart. Selected records appear in the browser console.

::example{#view-source}

## Match your app theme

Set chart CSS properties on the app theme or a parent of the chart. The bundled demos map these keys to their Docs theme. When a host leaves a color unset, Charts uses the corresponding app resource or browser system color.

| Property | Type | Description |
| --- | --- | --- |
| `--chart-accent`, `--chart-positive`, `--chart-negative`, `--chart-auxiliary`, `--chart-warning` | `color` | Series palette. Candles and waterfall bars use the positive and negative roles. |
| `--chart-background`, `--chart-surface`, `--chart-grid`, `--chart-border`, `--chart-text` | `color` | Plot surface, grid, axes, and text. |
| `--chart-font-size`, `--chart-font-family` | length, font family | Axis and legend typography. |
| `--chart-surface-radius`, `--chart-mark-radius`, `--chart-axis-label-radius`, `--chart-tooltip-radius` | length | Corner radii for the plot, marks, axis badges, and tooltip. |
| `--chart-grid-stroke-width`, `--chart-axis-stroke-width`, `--chart-crosshair-stroke-width` | length | Widths of grid, axis, and guide lines. |
| `--chart-grid-dash`, `--chart-crosshair-dash` | lengths or `none` | Dash lengths in drawing order. Use `none` for a solid line. |
| `--chart-axis-label-gap`, `--chart-tooltip-padding`, `--chart-tooltip-offset`, `--chart-legend-gap` | length | Spacing for labels, tooltips, and legends. |
| `--chart-tooltip-axis-clearance-ratio` | number | Space reserved for axis labels beside dashboard tooltips, in multiples of the font size. |
| `--chart-mark-stroke-width`, `--chart-mark-hover-stroke-width`, `--chart-mark-fill`, `--chart-mark-hover-fill` | length, percentage | Resting and hovered mark outlines and fill blend. |
| `--chart-heatmap-cell-gap`, `--chart-heatmap-cell-border-width` | length | Heatmap cell spacing and border width. |
| `--chart-spatial-axis`, `--chart-spatial-grid`, `--chart-spatial-tick-text`, `--chart-spatial-axis-title` | `color` | Colors for spatial axis lines, grid, tick numbers, and axis titles. |
| `--chart-spatial-surface-low`, `--chart-spatial-surface-high`, `--chart-spatial-surface-edge` | `color` | Low and high elevations and wireframe edges. |
| `--chart-spatial-column`, `--chart-spatial-column-shade`, `--chart-spatial-column-highlight` | color, number | Column fill and the weights used to shade sides and caps. |
| `--chart-spatial-volume-low`, `--chart-spatial-volume-high` | color | Low and high intensity colors for volume rendering. |
| `--chart-spatial-volume-opacity`, `--chart-spatial-voxel-radius` | number | Peak opacity and voxel radius in cell units. |
| `--chart-spatial-vector`, `--chart-spatial-arrow-size`, `--chart-spatial-vector-head-ratio` | color, length, number | Arrow color, head length and head aspect ratio. |
| `--chart-gesture-fill`, `--chart-gesture-stroke`, `--chart-selection-ring` | `color` | Drag fill, outline and selected mark rings. |
| `--chart-gesture-radius`, `--chart-gesture-stroke-width` | length | Brush and box zoom corners and outline width. The navigator window shares the corner radius. Defaults come from the app corner radius and axis stroke width. |
| `--chart-navigator-line`, `--chart-navigator-window`, `--chart-navigator-height` | color, color, length | Overview line, visible range tint, and overview height. |
| `--chart-navigator-handle`, `--chart-navigator-grip` | color | Handle fill and grip color. |
| `--chart-navigator-handle-width`, `--chart-navigator-handle-height`, `--chart-navigator-handle-radius` | length | Edge handle dimensions and corner radius. |
| `--chart-navigator-hit-width` | length | Interactive width of each edge. |
| `--chart-navigator-grip-width`, `--chart-navigator-grip-height` | length | Grip dimensions. |
| `--chart-navigator-hover-brightness` | number | Brightness on hover and focus. |
| `--chart-legend-hover-text`, `--chart-legend-muted` | `color` | Hovered and hidden legend labels. |
| `--chart-legend-swatch-radius`, `--chart-legend-swatch-size` | length | Legend swatch corners and size. |
| `--chart-plot-padding`, `--chart-plot-end-padding`, `--chart-legend-band` | length | Plot insets and the space reserved for the legend. |
| `--chart-bar-width-ratio`, `--chart-candle-width-ratio`, `--chart-volume-height` | fraction or percentage | Bar and candle width within a slot and volume height within the price plot. |
| `--chart-area-opacity`, `--chart-stacked-area-opacity`, `--chart-band-opacity`, `--chart-radar-opacity` | fraction or percentage | Area fills. |
| `--chart-point-radius`, `--chart-bubble-max-radius`, `--chart-box-max-width` | length | Marker size and upper limits for bubbles and boxes. |
| `--chart-pie-radius`, `--chart-doughnut-opening`, `--chart-polar-radius`, `--chart-gauge-radius` | fraction or percentage | Radial chart geometry. |
| `--chart-animation-duration`, `--chart-animation-update-duration` | duration | Dashboard entrance timing and shared hover transition duration. Reduced motion turns off animated transitions. |

Browse `chartStyleKeys` in `@fae-suite/charts-core/theme` for the shared keys. Set properties on a chart host to override an app default, then call `chart.refreshTheme()` after changing them. Explicit series options take precedence. For example, omitting an area’s `fill` uses the series color with `--chart-area-opacity`.

Pass the chart host to `new NumericHeatmapRenderer(host)` for a scoped palette, `--chart-mark-radius` and `--chart-numeric-heatmap-opacity`. Call `refreshTheme()` after changes. Named numeric heatmap ramps use the chart palette. To set a specific stop, use a scoped key such as `--chart-heatmap-dark-to-orange-3` or `--chart-heatmap-red-to-dark-to-green-negative-2`.

## Build a dashboard

The dashboard entry renders on a native canvas. Supply a builder result to createDashboardChart and use setOptions to update it.

| Charts | Examples |
| --- | --- |
| Categories | [Grouped bars](./grouped-bars.md), [Percent stacked area](./stacked-area.md), [Doughnut](./doughnut.md) |
| Distributions | [Scatter](./scatter.md), [Histogram](./histogram.md), [Box plot](./box-plot.md), [Violin](./violin.md), [Floating bars](./floating-bars.md), [Range band](./range-band.md) |
| Comparisons | [Waterfall](./waterfall.md), [Baseline](./baseline.md), [Radar](./radar.md), [Polar area](./polar-area.md), [Bubble](./bubble.md), [Gauge](./gauge.md) |
| Hierarchy and flow | [Treemap](./treemap.md), [Sunburst](./sunburst.md), [Funnel](./funnel.md), [Sankey](./sankey.md) |
| Geography and 3D | [Map](./map.md), [Spatial scatter](./spatial.md), [3D surface](./surface.md) |

## Build a useful first chart

Start with one numeric series, a titled axis, and an explicit height on the plot host. Run the included dashboard before adding a second series. Drag across the plot to inspect values and change the visible range to confirm that the viewport controls share the chart's state.

Keep sample preparation outside the framework component. Pass new series data to the mounted chart and dispose both the chart and its range controls when leaving the view. If the plot is blank, check the host dimensions first and compare the first two X values with the chosen scale.
