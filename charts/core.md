# Charts Core reference

## Theme and interaction

Use `readChartAppearance(host)` for canvas metrics and `presentationOf(metrics)` for sizes, proportions, opacity and timing. The `chartPresentationKeys` export maps each name to its CSS property. For example, `areaOpacity` reads `--chart-area-opacity` and accepts either `0.3` or `30%`. Use `resolveChartStyle(host)` for a resolved palette and colors. Read them again on theme changes.

Use `bindChartNavigation(target)` to manage pan and zoom listeners and `attachChartInteractionTools` for box zoom, brush, lasso and range selection. Map the selection with `regionDomains`, passing numeric scales or a pixel conversion function for each axis.

## Shared chart controls

Import `@fae-suite/charts-core/chart.css` for the navigator, legend and tooltip. The Cartesian stylesheet includes it automatically.

Use `attachChartInteractionTools(surface, target)` with a positioned plot host or a canvas in a positioned wrapper. Supply plot bounds in CSS pixels and implement `zoom`, `visit` and `range` for the capabilities the chart supports. A visitor reports the screen coordinates, series ID, data index and datum for each candidate mark. Core handles pointer capture, selection, Escape, and the drawing overlay.

Drag either edge of the range navigator to resize the visible interval. Drag the center to pan or click the overview to recenter. Focus either handle and use the arrow keys, Shift + arrow, Page Up, Page Down, Home or End.

```ts
import { createRangeNavigator, type ChartInteractionTools } from '@fae-suite/charts-core/interaction';
import '@fae-suite/charts-core/chart.css';

export function enableBrush(host: HTMLElement, tools: ChartInteractionTools) {
  const navigator = createRangeNavigator(host, tools);
  tools.setMode('brush');
  return () => navigator.dispose();
}
```

Box zoom and brush use `--chart-gesture-radius`, then the app's `--corner-radius` or `--ui-control-radius`. If none is set, they use `--chart-mark-radius`. The radius is capped at half the shorter side. The data bounds stay rectangular. Set `--chart-gesture-fill`, `--chart-gesture-stroke`, `--chart-gesture-stroke-width` and `--chart-selection-ring` to customize the overlay.

The interaction entry also exports `CartesianChartInteraction`, `createWindowNavigation`, `linkChartViews` and `mountSeriesLegend`. The rendering entry provides `Canvas2DRenderContext`, `mountModelCanvas`, `drawAxisBadge` and `drawCrosshairLines`. Use `ChartTooltipController` from the tooltip entry for shared tooltip behavior.

## Loading

Region loaders bound the number of in-flight requests. A timed-out load holds its slot until the promise settles. Pass the supplied AbortSignal into fetch or your storage adapter so cancellation can free the slot. The snapshot exposes loading keys and per-region errors.
