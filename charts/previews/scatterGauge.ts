/** Shows scatter gauge configured with min, max, and unit. */

import { samples } from './data/scatterGauge';
import { utilization } from './data/load';
import dataset from './data/load.ts?raw';
import { gaugeChart, scatterChart, type ScatterOptions } from '@fae-suite/charts-cartesian/dashboard/options';
import { dashboardExample } from './dashboard';

export function mount(host: HTMLElement) {
  if (host.dataset.example === 'scatter') return dashboardExample(host, 'Calibration samples', 'scatterChart',
    { samples },
    `scatterChart(samples)`, scatterChart(samples), (props, update, theme) => {
      const options: ScatterOptions = {};
      const apply = () => update(scatterChart, samples, options);
      props.toggle('Logarithmic X axis', false, value => { options.xScale = value ? 'log' : 'linear'; apply(); });
      props.toggle('Logarithmic Y axis', false, value => { options.yScale = value ? 'log' : 'linear'; apply(); });
      props.number('Point size (px)', 2 * theme.pointRadius, { min: 2, max: 20 }, value => { options.pointSize = value; apply(); });
    });
  return dashboardExample(host, 'Utilization', 'gaugeChart', { utilization },
    `gaugeChart('Utilization', utilization(0), { unit: '%' })`,
    gaugeChart('Utilization', utilization(0), { unit: '%' }), (props, update) => {
      let reading = utilization(0), showNeedle = true, divisions = 5;
      const apply = () => {
        update.custom(gaugeChart('Utilization', reading, { unit: '%', showNeedle, divisions }),
          `gaugeChart('Utilization', utilization(seconds), { unit: '%', showNeedle: ${showNeedle}, divisions: ${divisions} })`);
      };
      apply();
      props.samples.play(50, seconds => { reading = utilization(seconds); apply(); });
      props.number('Scale divisions', divisions, { min: 2, max: 10 }, value => { divisions = value; apply(); });
      props.toggle('Needle', showNeedle, value => { showNeedle = value; apply(); });
    }, { dataset, interval: 50 });
}
