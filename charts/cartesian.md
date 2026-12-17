# Cartesian charts reference

Calendar X values use Unix milliseconds. Tick boundaries use UTC. `Intl.DateTimeFormat` controls the label timezone and format. Plain numeric axes retain their numeric labels. Use left and right arrows to explore visible observations, Home and End to jump to the edges, and Escape to clear the cursor. A live region reads the selected values. Supply a translated `accessibleLabel` for the chart.

Call `setOptions` to replace a chart snapshot. For live OHLC data, use a bounded `DataWindow<OhlcPoint>` from `@fae-suite/charts-core` and call `chart.model.bindOhlcSeries('price', window, chart.invalidate)`. Append completed bars and use `updateLast` for the forming bar. Batch changes to redraw once. Range corrections on ordered, same-time bars reuse numeric storage and recompute affected blocks. Appends, eviction and structural changes prepare the affected series again. Numeric series also support incremental indexed updates through `bindNumericSeries`.

The optional `@fae-suite/charts-cartesian/ohlc` entry exports `groupOhlc(bars, intervalMs, originMs?)` for fixed-duration buckets. Supply chronological data. Each bucket retains the first open, highest high, lowest low and final close. Exchange-specific sessions and holiday calendars belong to the caller.

Import `createHeatmapChart` from `@fae-suite/charts-cartesian/heatmap`. For 3D plots, install [`@fae-suite/charts-spatial`](https://www.npmjs.com/package/@fae-suite/charts-spatial) and import `createSpatialChart` from it.

For a PNG of a visible chart, await `chart.exportPng()`. Pass `true` to include the interaction canvas. HTML tooltips are separate from the canvas image.

Set `legend: true` to toggle series from the keyboard or pointer. To link mounted Cartesian charts, call `linkCartesianCharts([first, second])`. It shares the horizontal viewport across compatible scales and snaps the data cursor independently in each chart. Call the returned function when unlinking.

Dense Cartesian line charts can draw solid opaque strokes together on a shared WebGL 2 surface. Styles using transparent colors, dashes, or exact line detail use the native Canvas path. The chart keeps its existing axes, hit testing and PNG export in either mode.

## Shape and surface tokens

Native Cartesian charts accept `type: 'candlestick'` for filled bodies and `type: 'ohlc'` for open and close ticks. A series can override `candleStyle.radius`, `candleStyle.wickWidth`, and `candleStyle.bodyStrokeWidth`. The default body radius follows `--chart-mark-radius`.

Set `yAxis.position` to `'left'` or `'right'` and `xAxis.position` to `'top'` or `'bottom'`. A separate `yAxisRight` reserves the right side and keeps the primary axis on the left. The `reverse` option on each scale changes the direction of its values. Use `showCrosshairLabels: true` for axis badges. With linked panes, `crosshair.horizontal`, `crosshair.xLabel`, and `crosshair.yLabel` let each pane draw only its own lines and badges.

Set `markerLines[].axisLabel` to show a marker value on its scale, as with a latest-price marker. Axis marks use `--chart-axis-label-radius`, `--chart-crosshair-color`, `--chart-crosshair-label-background`, `--chart-crosshair-label-text`, and `--chart-marker-label-text`.

Charts follow the host’s `--corner-radius` and `--card-radius`, up to 3px for marks and 8px for frames and tooltips. Override `--chart-mark-radius`, `--chart-surface-radius` or `--chart-tooltip-radius` independently. A value of `0px` gives square corners. Call the mounted chart’s `refreshTheme()` after changing paint resources. Native Cartesian bars also accept a per-series `barStyle.radius`. Import the tooltip stylesheet for the native legend and tooltip treatments.

Dashboard charts read these keys at mount and on `refreshTheme()`. The mount's `style` accepts pixel values for `markRadius`, `surfaceRadius` and `tooltipRadius`. The host's surface, border, text, accent and status colors supply defaults for the chart palette. Floating ranges, waterfalls, pie sectors and standard bars use rounded marks. Dense batched bars and adjacent histogram bins retain their contiguous geometry.

## Dashboard charts


```ts
import { categoryChart, createDashboardChart } from '@fae-suite/charts-cartesian/dashboard';

const host = document.querySelector<HTMLElement>('#revenue')!;
const chart = createDashboardChart(host, style => ({
  ...categoryChart(['Jan', 'Feb', 'Mar'], [
    { name: 'Subscriptions', values: [4, 7, 8], color: style.accent },
    { name: 'Services', values: [3, 2, 4], color: style.positive },
  ], { stacking: 'total' }),
  animation: false,
}), { reader: { label: 'Monthly revenue' } });

const png = chart.instance.getDataURL({ type: 'png', pixelRatio: 2 });
chart.dispose();
```

| Builder | Supported data and controls |
| --- | --- |
| `categoryChart` | Stable category keys and display labels, grouped or horizontal bars, stacked bars and areas, signed percentage stacks, line and step interpolation, per-series colors and independent stack groups |
| `histogramChart`, `binSamples` | Automatic equal-width bins (Sturges), a requested bin count or explicit edges, per-bin colors, sample counts or probability density. The last bin includes its upper edge. Other bins exclude it. |
| `rangeBandChart` | Pairs of lower and upper bounds, including intervals that cross zero, gaps, stepped bounds, color and opacity |
| `intervalChart` | Vertical or horizontal floating bars and error bars, cap width, stroke width, colors and extra tooltip values |
| `pieChart` | Pies and doughnuts, inner and outer radii, start and pad angles, labels, custom label format and legend selection |
| `bubbleChart` | Area proportional to magnitude, configurable scale and maximum radius |
| `boxPlotChart`, `summarizeBox` | Raw samples or ordered five-number summaries, outliers and horizontal or vertical orientation |
| `waterfallChart` | Opening balance, signed changes, subtotals and totals, per-item colors and orientation |
| `baselineChart` | Separate colors above and below a numeric threshold, including filled areas and missing observations |
| `radarChart`, `polarAreaChart` | Multiple radar profiles with per-axis bounds, and equal-angle polar sectors with a radial value scale |

Use `summarizeBox(label, samples)` to compute linearly interpolated quartiles and Tukey whiskers at 1.5 times the interquartile range. Pass a third numeric argument to change the whisker multiplier. `binSamples` and `summarizeBox` ignore nonfinite observations.

For wide category bar charts, `batchBars: true` groups bars into native drawing paths and supports horizontal, vertical and signed stacks. In the four-series, 500-category benchmark, ordinary bars were faster in Firefox and WebKit. Batched bars were faster in Chromium. For dense histograms, pass `{ batchBins: true }` as the third argument to `histogramChart`. Contiguous equal-width bins with a shared color use batched rectangles. Irregular widths, gaps and individual colors use the interval renderer. Batched paths retain the underlying values and axis tooltips. Use ordinary bars for individual marker emphasis and per-bar styling.

Individual bubble charts with 3,000 or more observations process up to 2,000 markers per progressive rendering step. Native series options allow an application to choose its own scheduling when interaction latency matters.


For percentage stacks the denominator includes all supplied members of each stack. Positive and negative values use separate totals. A hidden series keeps its share of the denominator. Use `null` for missing category and range values. On the streaming Cartesian entry, `interpolation` also accepts `step-before`, `step-middle` and `step-after`.

Dashboard charts read CSS variables from their host. Set `--chart-text`, `--chart-text-muted`, `--chart-grid`, `--chart-border`, `--chart-background`, `--chart-surface`, `--chart-accent`, `--chart-positive`, `--chart-negative`, `--chart-auxiliary`, `--chart-warning`, `--chart-series-6`, `--chart-font-family` or `--chart-font-size`. The mount also accepts a typed `style` override and a series palette. Call `refreshTheme()` after a theme switch. Supply a style callback to update explicit series colors with the theme.

The host resizes automatically. `setOptions(next)` replaces a snapshot. Pass `{ notMerge: false }` to merge a native option update. The optional `reader` provides left and right arrow navigation through inline series data, Home and End, and Escape. Supply `reader.describe` for domain-specific units or value formatting. For a native dataset or transform, supply an accessible summary through the native ARIA options or a companion data table.

### Smaller bundles

Load a single builder and the canvas mount separately. Give the host a height.

```ts
import { categoryChart } from '@fae-suite/charts-cartesian/dashboard/category';
import { mountDashboardChart } from '@fae-suite/charts-cartesian/dashboard/modular';
import '@fae-suite/charts-cartesian/dashboard/category.css';

const chart = mountDashboardChart(document.querySelector<HTMLElement>('#orders')!,
  categoryChart(['Open', 'Closed'], [{ name: 'Orders', values: [12, 28] }]));
```

From the public workspace run `npm run build`, then `node test/profileDashboard.mjs` with Playwright Chromium (or `CHROME_PATH`), Firefox and WebKit installed. The run writes browser screenshots and timing data under `.tmp/dashboard-profile`. To compare streaming builds, set `CHART_BASELINE` to a directory containing the previous compiled `core` and `cartesian` entries and run `node test/profileStreaming.mjs`.
