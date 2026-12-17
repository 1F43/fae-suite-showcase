/** Shows categories configured with examples, kind, and stacking. */

import { months, orders, regions } from './data/categories';
import { interpolationProp, type Interpolation } from './props';
import { percentage } from '@fae-suite/charts-core';
import { categoryChart, pieChart, type CategoryOptions } from "@fae-suite/charts-cartesian/dashboard/options";
import { dashboardExample } from "./dashboard";

const examples: Record<string, (host: HTMLElement) => () => void> = {
  "grouped-bars": (host) => dashboardExample(host, "Grouped orders by month", "categoryChart",
    { months, orders },
    `categoryChart(months, orders)`, categoryChart(months, orders), (props, update) => {
      const options: CategoryOptions = {};
      const apply = () => update(categoryChart, months, orders, options);
      props.toggle('Horizontal bars', false, (value) => { options.horizontal = value; apply(); });
      props.select<CategoryOptions['stacking'] & string>('Stacking', 'none', [
        { label: 'Grouped', value: 'none' }, { label: 'Stacked', value: 'total' }, { label: '100% stacked', value: 'percent' },
      ], (value) => { options.stacking = value; apply(); });
    }),
  "stacked-area": (host) => dashboardExample(host, "Order share by channel", "categoryChart",
    { months, orders },
    `categoryChart(months, orders, { kind: 'area', stacking: 'percent' })`, categoryChart(months, orders, { kind: "area", stacking: "percent" }), (props, update) => {
      let percent = true;
      let interpolation: Interpolation = 'smooth';
      const apply = () => update(categoryChart, months, orders, { kind: 'area', stacking: percent ? 'percent' : 'total', interpolation });
      props.toggle('Normalize to 100%', true, (value) => { percent = value; apply(); });
      interpolationProp(props, (value) => { interpolation = value; apply(); });
    }),
  "doughnut": (host) => dashboardExample(host, "Order share by region", "pieChart",
    { regions },
    `pieChart('Orders', regions, { doughnut: true })`, pieChart("Orders", regions, { doughnut: true }), (props, update, theme) => {
      let opening = Math.round(theme.doughnutOpening * 100), labels = true, gap = theme.sliceGapAngle;
      let doughnut = true;
      const apply = () => update(pieChart, 'Orders', regions, { radius: [`${doughnut ? opening : 0}%`, percentage(theme.pieRadius)], showLabels: labels, padAngle: gap });
      props.toggle('Doughnut opening', doughnut, (value) => { doughnut = value; apply(); });
      props.number('Inner opening (%)', opening, { min: 0, max: 70 }, (value) => { opening = value; apply(); });
      props.number('Slice gap (°)', gap, { min: 0, max: 12 }, (value) => { gap = value; apply(); });
      props.toggle('Percentage labels', true, (value) => { labels = value; apply(); });
    }),
};

export function mount(host: HTMLElement) {
  return examples[host.dataset.example!](host);
}
