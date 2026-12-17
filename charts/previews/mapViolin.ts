/** Shows map violin configured with min, max, and imports. */

import { territory, geometry, regions } from './data/territory';
import dataset from './data/territory.ts?raw';
import { groups } from './data/mapViolin';
import { registerDashboardMap } from '@fae-suite/charts-cartesian/dashboard';
import { mapChart, violinChart, type MapOptions, type ViolinOptions } from '@fae-suite/charts-cartesian/dashboard/options';
import { dashboardExample } from './dashboard';

export function mount(host: HTMLElement) {
  if (host.dataset.example === 'map') {
    registerDashboardMap(territory, geometry);
    return dashboardExample(host, 'Open requests by service district', 'mapChart',
      { territory, geometry, regions },
      `mapChart('Open requests', territory, regions)`, mapChart('Open requests', territory, regions),
      (props, update) => {
        const options: MapOptions = {};
        const apply = () => update(mapChart, 'Open requests', territory, regions, options);
        props.toggle('District labels', true, value => { options.showLabels = value; apply(); });
        props.toggle('Color scale', true, value => { options.showColorScale = value; apply(); });
        props.toggle('Pan and zoom', true, value => { options.roam = value; apply(); });
        props.number('Color scale maximum', 87, { min: 60, max: 120 }, value => { options.max = value; apply(); });
      }, { dataset, imports: ['registerDashboardMap'], code: `registerDashboardMap(territory, geometry);` });
  }
  return dashboardExample(host, 'First response time by channel', 'violinChart',
    { groups },
    `violinChart('Response time', groups)`, violinChart('Response time', groups), (props, update, theme) => {
      const options: ViolinOptions = {};
      const apply = () => update(violinChart, 'Response time', groups, options);
      props.toggle('Horizontal', false, value => { options.horizontal = value; apply(); });
      props.toggle('Show median', true, value => { options.showMedian = value; apply(); });
      props.toggle('Trim to samples', true, value => { options.trim = value; apply(); });
      props.number('Bandwidth (0 = auto)', 0, { min: 0, max: 20, step: 0.5 }, value => { options.bandwidth = value || undefined; apply(); });
      props.number('Density steps', 48, { min: 8, max: 128, step: 4 }, value => { options.resolution = value; apply(); });
      props.number('Group width (%)', Math.round(theme.violinWidthRatio * 100), { min: 10, max: 100, step: 5 }, value => { options.widthRatio = value / 100; apply(); });
    });
}
