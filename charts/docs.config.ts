/** Sets the chart manual routes and navigation for the documentation reader. */

import { defineConfig } from "@fae-suite/docs";

export default defineConfig({
  title: "Charts",
  base: "/charts/",
  navigation: [
    { label: "Guide", pages: ["index"] },
    { label: "Canvas charts", pages: ["line-area", "area", "candlesticks", "panes", "heatmap"] },
    { label: "3D charts", pages: ["spatial", "line-3d", "bubble-3d", "columns-3d"] },
    { label: "Surfaces and volumes", pages: ["surface", "volume", "isosurface", "vector-field"] },
    { label: "Customization", pages: ["custom-chart", "custom-painting", "live-painting"] },
    { label: "Categories", pages: ["grouped-bars", "stacked-area", "doughnut"] },
    { label: "Distributions", pages: ["scatter", "histogram", "box-plot", "violin", "floating-bars", "range-band"] },
    { label: "Comparisons", pages: ["waterfall", "baseline", "radar", "polar-area", "bubble", "gauge"] },
    { label: "Hierarchy and flow", pages: ["treemap", "sunburst", "funnel", "sankey"] },
    { label: "Geography", pages: ["map"] },
  ],
  examples: {
    'view-source': './exampleSource.ts',
    line: "./previews/line.ts",
    area: "./previews/line.ts",
    candles: "./previews/candles.ts",
    panes: "./previews/panes.ts",
    heatmap: "./previews/heatmap.ts",
    spatial: "./previews/spatial.ts",
    ...Object.fromEntries(["columns-3d", "volume", "isosurface", "vector-field"].map(id => [id, "./previews/fields.ts"])),
    "line-3d": "./previews/spatialSeries.ts",
    "bubble-3d": "./previews/spatialSeries.ts",
    "live-painting": "./previews/live.ts",
    "custom-chart": "./previews/custom.ts",
    "custom-painting": "./previews/custom.ts",
    scatter: "./previews/scatterGauge.ts",
    gauge: "./previews/scatterGauge.ts",
    surface: "./previews/surface.ts",
    map: "./previews/mapViolin.ts",
    violin: "./previews/mapViolin.ts",
    ...Object.fromEntries(["treemap", "sunburst", "funnel", "sankey"].map((id) => [id, "./previews/hierarchyFlow.ts"])),
    ...Object.fromEntries(["grouped-bars", "stacked-area", "doughnut"].map((id) => [id, "./previews/categories.ts"])),
    ...Object.fromEntries(["histogram", "box-plot", "floating-bars", "range-band"].map((id) => [id, "./previews/distributions.ts"])),
    ...Object.fromEntries(["waterfall", "baseline", "radar", "polar-area", "bubble"].map((id) => [id, "./previews/comparisons.ts"])),
  },
});
