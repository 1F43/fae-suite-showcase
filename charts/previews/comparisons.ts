/** Shows how to configure comparisons with positive color. */

import { changes } from './data/balance';
import dataset from './data/balance.ts?raw';
import { values, dimensions, profiles, polar, bubbles } from './data/comparisons';
import { interpolationProp, type Interpolation } from './props';
import { baselineChart, bubbleChart, polarAreaChart, radarChart, waterfallChart } from "@fae-suite/charts-cartesian/dashboard/options";
import { dashboardExample } from "./dashboard";

const examples: Record<string, (host: HTMLElement) => () => void> = {
  "waterfall": (host) => dashboardExample(host, "From opening to closing balance", "waterfallChart",
    { changes },
    `style => waterfallChart('Balance', changes, { positiveColor: style.positive, negativeColor: style.negative, totalColor: style.accent })`,
    (style) => waterfallChart("Balance", changes, { positiveColor: style.positive, negativeColor: style.negative, totalColor: style.accent }), (props, update) => {
      let start = 0, horizontal = false;
      const apply = () => update.custom(style => waterfallChart('Balance', changes, { start, horizontal,
        positiveColor: style.positive, negativeColor: style.negative, totalColor: style.accent }),
        `style => waterfallChart('Balance', changes, { start: ${start}, horizontal: ${horizontal}, positiveColor: style.positive, negativeColor: style.negative, totalColor: style.accent })`);
      props.number('Opening balance', start, { min: -40, max: 60 }, (value) => { start = value; apply(); });
      props.toggle('Horizontal bars', false, (value) => { horizontal = value; apply(); });
    }, { dataset }),
  "baseline": (host) => dashboardExample(host, "Difference from target", "baselineChart",
    { values },
    `style => baselineChart('Difference', values.map((y, x) => [x, y]), 0, { above: style.positive, below: style.negative })`,
    (style) => baselineChart("Difference", values.map((y, x) => [x, y]), 0, { above: style.positive, below: style.negative }), (props, update) => {
      let target = 0;
      let interpolation: Interpolation = 'smooth';
      const apply = () => update.custom(style => baselineChart('Difference', values.map((y, x) => [x, y]), target,
        { above: style.positive, below: style.negative }, { interpolation }),
        `style => baselineChart('Difference', values.map((y, x) => [x, y]), ${target}, { above: style.positive, below: style.negative }, { interpolation: '${interpolation}' })`);
      props.number('Target value', 0, { min: -4, max: 5 }, value => { target = value; apply(); });
      interpolationProp(props, value => { interpolation = value; apply(); });
    }),
  "radar": (host) => dashboardExample(host, "Performance profiles", "radarChart",
    { dimensions, profiles },
    `radarChart(dimensions.map(name => ({ name, max: 10 })), profiles)`, radarChart(dimensions.map((name) => ({ name, max: 10 })), profiles), (props, update) => {
      let rings = 4, circular = false;
      const apply = () => {
        const option = radarChart(dimensions.map(name => ({ name, max: 10 })), profiles);
        const next = { ...option, radar: { ...option.radar, splitNumber: rings, shape: circular ? 'circle' as const : 'polygon' as const } };
        update.custom(next,
          `{ ...base, radar: { ...base.radar, splitNumber: ${rings}, shape: '${next.radar.shape}' } }`,
          'const base = radarChart(dimensions.map(name => ({ name, max: 10 })), profiles);\n');
      };
      props.number('Grid rings', rings, { min: 2, max: 8 }, value => { rings = value; apply(); });
      props.toggle('Circular grid', circular, value => { circular = value; apply(); });
    }),
  "polar-area": (host) => dashboardExample(host, "Activity by time of day", "polarAreaChart",
    { polar },
    `polarAreaChart('Sessions', polar)`, polarAreaChart("Sessions", polar), (props, update) => {
      let angle = 90, labels = true;
      const apply = () => {
        const option = polarAreaChart('Sessions', polar);
        const next = { ...option, angleAxis: { ...option.angleAxis, startAngle: angle, axisLabel: { show: labels } } };
        update.custom(next,
          `{ ...base, angleAxis: { ...base.angleAxis, startAngle: ${angle}, axisLabel: { show: ${labels} } } }`,
          "const base = polarAreaChart('Sessions', polar);\n");
      };
      props.number('Start angle (°)', angle, { min: 0, max: 360, step: 15 }, value => { angle = value; apply(); });
      props.toggle('Category labels', labels, value => { labels = value; apply(); });
    }),
  "bubble": (host) => dashboardExample(host, "Volume by segment", "bubbleChart",
    { bubbles },
    `bubbleChart('Segments', bubbles, { maxSize: 24 })`,
    bubbleChart("Segments", bubbles, { maxSize: 24 }), (props, update, theme) => {
      props.number('Maximum bubble radius (px)', theme.bubbleMaxRadius, { min: 4, max: 26 }, (maxRadius) =>
        update(bubbleChart, 'Segments', bubbles, { maxRadius, maxSize: 24 }));
    }),
};

export function mount(host: HTMLElement) {
  return examples[host.dataset.example!](host);
}
