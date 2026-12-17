/** Lists data and property grid options used by the showcase settings tables. */

import { accessibleName } from './shared';
import type { Setting } from './shared';

export const gridSettings: Record<string, readonly Setting[]> = {
  'data-grid': [
    ['rows / store / dataSource', 'row[] / DataGridStore / DataGridPageSource', 'Supplies records from a local array, an incremental store, or a paged source.'],
    ['getRowId', '(row) => string', 'Provides a stable row identity.'],
    ['columns', 'GridColumn[]', 'Defines values, types, formatting, custom cells and headers, editors, filters, sizing, and pinning.'],
    ['rowHeightMode / rowHeight', 'auto | fixed / number', 'Measures wrapped content or uses a fixed height.'],
    ['overscan / columnVirtualization', 'number / boolean | { overscan }', 'Controls how many offscreen rows and columns are mounted. Rows are always virtualized.'],
    ['fitColumnsToWidth / columnFixing / showHeader', 'boolean', 'Controls column fitting, pinning support, and header visibility.'],
    ['initialLayout / layoutState / onLayoutStateChange', 'DataGridLayoutState / callback', 'Restores and saves column arrangement, sort, and filters.'],
    ['selectionMode / multipleSelectionBehavior', 'single | multiple / replace | toggle', 'Sets selection and how clicks update it.'],
    ['selectedRowIds / onSelectionChange', 'Set<string> / callback', 'Controls and observes selection.'],
    ['globalFilter / columnFilters / valueFilters / comparisons', 'query settings', 'Defines global search, typed filters, selected values, and comparisons.'],
    ['sort / sorting / onSortingChange', 'sort rule / sort rules / callback', 'Controls one or several sort keys.'],
    ['grouping / summaries', 'group and summary settings', 'Defines row groups and group or overall totals.'],
    ['paging / remoteOperations / onQueryChange', 'page and query settings', 'Connects paging, filtering, sorting, and grouping to a local or remote source.'],
    ['mountDetail / expandedRowIds / onRowExpandedChange', 'renderer / Set<string> / callback', 'Renders expandable row details and tracks expansion.'],
    ['newestFirst / freezeRowOrder', 'boolean', 'Controls record order and keeps existing rows anchored during updates.'],
    ['loading / emptyContent / noResultsContent / errorContent', 'state / content', 'Provides feedback for data states.'],
    ['exportOptions / onReady', 'export settings / callback', 'Configures downloads and provides access to the grid API.'],
    ['getCellContextMenuItems / getHeaderContextMenuItems / getGroupContextMenuItems', 'callbacks', 'Extends contextual actions supplied by the grid.'],
  ],
  'property-grid': [
    ['schema', 'PropertyGridItem[]', 'Defines categories, descriptions, editor types, bounds, defaults, conditional visibility, and errors.'],
    ['values / onValueChange', 'object / (id, value) => void', 'Supplies values by field ID and receives edits.'],
    ['searchable / searchPlaceholder', 'boolean / string', 'Shows the built-in search field and sets its hint.'],
    ['globalFilter', 'string', 'Filters properties using a query supplied by the caller, including when the built-in field is hidden.'],
    ['onGlobalFilterChange', '(value: string) => void', 'Reports edits from the built-in search field.'],
    ['rowHeight / overscan', 'number', 'Controls row size and how many extra rows are mounted outside the viewport.'],
    ['defaultExpanded / collapsedCategories / onCategoryExpandedChange', 'boolean / Set<string> / callback', 'Sets initial disclosure or lets the app control categories.'],
    ['mountEditor', 'renderer', 'Supplies a custom editor for a schema item.'],
    ['emptyContent', 'string | Node', 'Provides content when no properties match.'], accessibleName,
  ],
};
