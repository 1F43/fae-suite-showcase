/** Shows how to configure spatial with accessible label, legend, and x axis. */

import { cloud } from './data/spatial';
import dataset from './data/spatial.ts?raw';
import { canvasSource, expression } from './source';
import { readChartAppearance } from '@fae-suite/charts-core';
import { spatialProps } from './spatialProps';
import { createSpatialChart, type SpatialCanvasOptions } from "@fae-suite/charts-spatial";
import { chartExample, observeTheme } from "./preview";
import { mountViewTools } from './viewTools';

const source = `import { createSpatialChart } from '@fae-suite/charts-spatial';
import '@fae-suite/charts-spatial/styles.css';
import { scanA, scanB } from './data';

const chart = createSpatialChart(host, CHART_OPTIONS);

// On unmount
chart.dispose();`;

export function mount(host: HTMLElement) {
  return chartExample(host, "Calibration scans", source, (plot, _, props) => {
    props.files['data.ts'] = dataset + '\nexport const scanA = cloud(-1.8);\nexport const scanB = cloud(1.8);';
    const options: SpatialCanvasOptions = {
      accessibleLabel: "Calibration scans by position",
      legend: true,
      xAxis: { title: "Width" },
      yAxis: { title: "Depth" },
      zAxis: { title: "Height" },
      series: [
        { id: "a", name: "Scan A", type: "scatter", data: cloud(-1.8) },
        { id: "b", name: "Scan B", type: "scatter", data: cloud(1.8) },
      ],
      camera: { azimuth: 0 },
    };
    const chart = createSpatialChart(plot, options);
    props.source(() => canvasSource(source, {
      ...options, series: options.series.map(s => ({ ...s, data: expression(s.id === 'a' ? 'scanA' : 'scanB') })),
    }, chart.model.getCamera()));
    const stop = observeTheme(chart.refreshTheme, plot);
    props.number('Point diameter', readChartAppearance(plot).metrics.pointRadius * 2, { min: 2, max: 24 }, pointSize => {
      options.series = options.series.map(series => ({ ...series, pointSize }));
      chart.setOptions(options);
    });
    spatialProps(plot, chart, options, props);

    const disposeTools = mountViewTools(plot, props, chart.tools, false);
    return () => { disposeTools(); stop(); chart.dispose(); };
  });
}
