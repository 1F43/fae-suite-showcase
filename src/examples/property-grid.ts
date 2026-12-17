/** Shows property grid with change and global filter change handling in a working example. */

import { createPropertyGrid, type PropertyGridOptions } from '@fae-suite/grid';
import { createChoiceToggle, createSearchInput, type ChoiceToggleSettings } from '@fae-suite/ui';
import { el } from '../view';

type PropertyDemoProps = Pick<PropertyGridOptions, 'searchable' | 'rowHeight' | 'overscan' | 'defaultExpanded'>;

const startingValues = {
  title: 'Design library',
  columns: 4,
  density: 'standard',
  guides: true,
  owner: 'Design systems',
  guideColor: 'Neutral',
  previewCode: 'preview-demo',
};
const densityEditor: NonNullable<PropertyGridOptions['schema'][number]['mountEditor']> = (host, first) => {
  const settings = (state: typeof first): ChoiceToggleSettings => ({
    ariaLabel: state.property.label,
    options: [{ value: 'standard', label: 'Standard' }, { value: 'compact', label: 'Compact' }],
    value: String(state.value), onChange: state.commit,
  });
  const control = createChoiceToggle(host, settings(first));
  return { update: state => control.update(settings(state)), dispose: control.dispose };
};

const properties: PropertyGridOptions['schema'] = [
  { id: 'title', label: 'Workspace name', category: 'General', editor: 'text' },
  { id: 'owner', label: 'Team', category: 'General', editor: 'readonly' },
  { id: 'columns', label: 'Columns', category: 'Layout', editor: 'number', min: 1, max: 12, step: 1,
    description: 'How many columns the workspace can display.' },
  { id: 'density', label: 'Density', category: 'Layout', editor: 'select', mountEditor: densityEditor },
  { id: 'guides', label: 'Show guides', category: 'Layout', editor: 'boolean' },
  { id: 'guideColor', label: 'Guide color', category: 'Layout', editor: 'select',
    options: [{ label: 'Neutral', value: 'Neutral' }, { label: 'Accent', value: 'Accent' }],
    visibleWhen: { propertyId: 'guides', equals: true } },
  { id: 'previewCode', label: 'Preview code', category: 'Sharing', editor: 'secret' },
];
function createPropertyAppearance() {
  let previousExpanded: boolean | undefined;
  let collapsed = new Set<string>();
  return (props: PropertyDemoProps, refresh: () => void) => {
    const { defaultExpanded = true, searchable = false, rowHeight = 38, overscan = 8 } = props;
    if (previousExpanded !== defaultExpanded) {
      previousExpanded = defaultExpanded;
      collapsed = defaultExpanded ? new Set() : new Set(properties.map(property => property.category!));
    }
    return {
      schema: properties, searchable, rowHeight, overscan, collapsedCategories: collapsed,
      onCategoryExpandedChange(category: string, expanded: boolean) {
        collapsed = new Set(collapsed);
        if (expanded) collapsed.delete(category);
        else collapsed.add(category);
        refresh();
      },
    };
  };
}

export function mount(host: HTMLElement, props: PropertyDemoProps = {}) {
  const workspace = el('div', 'property-workspace');
  const searchHost = el('div', 'property-search');
  const surface = el('div', 'property-host');
  workspace.append(searchHost, surface);
  host.append(workspace);
  let values: PropertyGridOptions['values'] = startingValues;
  let query = '';
  const searchSettings = () => ({
    type: 'search', ariaLabel: 'Find a workspace property', placeholder: 'Find a workspace property…',
    clearable: true, value: query, onChange: setQuery,
  });
  const search = createSearchInput(searchHost, searchSettings());
  searchHost.hidden = !!props.searchable;
  const appearance = createPropertyAppearance();
  const settings = (): PropertyGridOptions => ({
    ariaLabel: 'Workspace properties',
    ...appearance(props, refresh),
    globalFilter: query,
    onGlobalFilterChange: setQuery,
    values,
    onValueChange(id, value) {
      values = { ...values, [id]: value };
      refresh();
    },
  });
  const grid = createPropertyGrid(surface, settings());
  function refresh() { grid.update(settings()); }
  function setQuery(value: string) {
    query = value;
    search.update(searchSettings());
    refresh();
  }
  return Object.assign(() => { search.dispose(); grid.dispose(); workspace.remove(); }, {
    updateOptions(next: PropertyDemoProps) {
      props = next;
      searchHost.hidden = !!props.searchable;
      refresh();
    },
  });
}
