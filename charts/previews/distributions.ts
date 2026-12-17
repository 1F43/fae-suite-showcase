/** Shows distributions configured with examples, min, and max. */

import { responseTimes, queues, intervals } from './data/distributions';
import { interpolationProp, type Interpolation } from './props';
import { binSamples, boxPlotChart, histogramChart, intervalChart, rangeBandChart, summarizeBox } from "@fae-suite/charts-cartesian/dashboard/options";
import { forecast } from './data/forecast';
import dataset from './data/forecast.ts?raw';
import { dashboardExample } from "./dashboard";

const examples: Record<string, (host: HTMLElement) => () => void> = {
  "histogram": (host) => dashboardExample(host, "Response times in milliseconds", "binSamples, histogramChart",
    { responseTimes },
    `histogramChart('Responses', binSamples(responseTimes, 8))`,
    histogramChart("Responses", binSamples(responseTimes, 8)), (props, update) => {
      props.number('Bin count', 8, { min: 3, max: 24 }, value =>
        update.custom(histogramChart('Responses', binSamples(responseTimes, value)),
          `histogramChart('Responses', binSamples(responseTimes, ${value}))`));
    }),
  "box-plot": (host) => dashboardExample(host, "Wait times by queue", "boxPlotChart, summarizeBox",
    { queues },
    `boxPlotChart('Minutes', queues.map(({ label, samples }) => summarizeBox(label, samples)))`, boxPlotChart("Minutes", queues.map(({ label, samples }) => summarizeBox(label, samples))), (props, update) => {
      const boxes = queues.map(({ label, samples }) => summarizeBox(label, samples));
      let horizontal = false, outliers = true;
      const apply = () => update.custom(
        boxPlotChart('Minutes', outliers ? boxes : boxes.map(box => ({ ...box, outliers: [] })), horizontal),
        `boxPlotChart('Minutes', queues.map(({ label, samples }) => summarizeBox(label, samples))${outliers ? '' : '.map(box => ({ ...box, outliers: [] }))'}, ${horizontal})`,
      );
      props.toggle('Horizontal boxes', false, (value) => { horizontal = value; apply(); });
      props.toggle('Outliers', true, (value) => { outliers = value; apply(); });
    }),
  "floating-bars": (host) => dashboardExample(host, "Delivery windows by region", "intervalChart",
    { intervals },
    `intervalChart('Delivery time (hours)', intervals, 'floatingBar', { horizontal: true })`, intervalChart("Delivery time (hours)", intervals, "floatingBar", { horizontal: true }), (props, update, theme) => {
      let horizontal = true, width = Math.round(theme.intervalWidthRatio * 100);
      const apply = () => update(intervalChart, 'Delivery time (hours)', intervals, 'floatingBar', { horizontal, widthRatio: width / 100 });
      props.toggle('Horizontal bars', true, (value) => { horizontal = value; apply(); });
      props.number('Bar width (%)', width, { min: 15, max: 95 }, (value) => { width = value; apply(); });
    }),
  "range-band": (host) => dashboardExample(host, "Forecast envelope", "rangeBandChart",
    { forecast },
    `rangeBandChart('Demand', forecast)`, rangeBandChart("Demand", forecast), (props, update, theme) => {
      let opacity = Math.round(theme.bandOpacity * 100);
      let interpolation: Interpolation = 'smooth';
      const apply = () => update(rangeBandChart, 'Demand', forecast, { opacity: opacity / 100, interpolation });
      props.number('Band opacity (%)', opacity, { min: 10, max: 100 }, (value) => { opacity = value; apply(); });
      interpolationProp(props, (value) => { interpolation = value; apply(); });
    }, { dataset }),
};

export function mount(host: HTMLElement) {
  return examples[host.dataset.example!](host);
}
