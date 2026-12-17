/** Shows hierarchy flow configured with min and max. */

import { stages, tree, nodes, links } from './data/hierarchyFlow';
import { funnelChart, sankeyChart, sunburstChart, treemapChart,
  type FunnelOptions, type SankeyOptions, type SunburstOptions, type TreemapOptions,
} from '@fae-suite/charts-cartesian/dashboard/options';
import { dashboardExample } from './dashboard';

export function mount(host: HTMLElement) {
  switch (host.dataset.example) {
    case 'funnel': return dashboardExample(host, 'Trial conversion', 'funnelChart',
      { stages },
    `funnelChart('Trial conversion', stages)`, funnelChart('Trial conversion', stages), (props, update, theme) => {
        const options: FunnelOptions = {};
        const apply = () => update(funnelChart, 'Trial conversion', stages, options);
        props.select('Stage order', 'input' as NonNullable<FunnelOptions['order']>, [
          { value: 'input', label: 'Input order' }, { value: 'ascending', label: 'Smallest first' }, { value: 'descending', label: 'Largest first' },
        ], value => { options.order = value; apply(); });
        props.toggle('Horizontal', false, value => { options.orientation = value ? 'horizontal' : 'vertical'; apply(); });
        props.toggle('Stage labels', true, value => { options.showLabels = value; apply(); });
        props.number('Stage gap (px)', theme.axisLabelGap, { min: 0, max: 22 }, value => { options.gap = value; apply(); });
      });
    case 'treemap': return dashboardExample(host, 'Operating costs by team', 'treemapChart',
      { tree },
    `treemapChart('Operating costs', tree)`, treemapChart('Operating costs', tree), (props, update, theme) => {
        const options: TreemapOptions = {};
        const apply = () => update(treemapChart, 'Operating costs', tree, options);
        props.toggle('Tile labels', true, value => { options.showLabels = value; apply(); });
        props.toggle('Drill-down', true, value => { options.drillDown = value; apply(); });
        props.toggle('Top level only', false, value => { options.visibleDepth = value ? 1 : undefined; apply(); });
        props.number('Tile gap (px)', theme.axisLabelGap, { min: 0, max: 16 }, value => { options.gap = value; apply(); });
      });
    case 'sunburst': return dashboardExample(host, 'Operating costs by team', 'sunburstChart',
      { tree },
    `sunburstChart('Operating costs', tree)`, sunburstChart('Operating costs', tree), (props, update, theme) => {
        const options: SunburstOptions = {};
        const apply = () => update(sunburstChart, 'Operating costs', tree, options);
        props.number('Inner opening (%)', Math.round(theme.sunburstOpening * 100), { min: 0, max: 65 }, value => { options.innerRadius = value; apply(); });
        props.toggle('Sector labels', true, value => { options.showLabels = value; apply(); });
        props.toggle('Drill-down', true, value => { options.drillDown = value; apply(); });
        props.toggle('Clockwise', true, value => { options.clockwise = value; apply(); });
      });
    default: return dashboardExample(host, 'Visitor paths', 'sankeyChart', { nodes, links },
    `sankeyChart('Visitor paths', nodes, links)`,
      sankeyChart('Visitor paths', nodes, links), (props, update, theme) => {
        const options: SankeyOptions = {};
        const apply = () => update(sankeyChart, 'Visitor paths', nodes, links, options);
        props.toggle('Vertical flow', false, value => { options.orientation = value ? 'vertical' : 'horizontal'; apply(); });
        props.select('Node alignment', 'justify' as NonNullable<SankeyOptions['align']>, [
          { value: 'left', label: 'Start' }, { value: 'justify', label: 'Justify' }, { value: 'right', label: 'End' },
        ], value => { options.align = value; apply(); });
        props.number('Node gap (px)', theme.sankeyNodeGap, { min: 0, max: 36 }, value => { options.nodeGap = value; apply(); });
        props.toggle('Node labels', true, value => { options.showLabels = value; apply(); });
        props.toggle('Pan and zoom', true, value => { options.roam = value; apply(); });
      });
  }
}
