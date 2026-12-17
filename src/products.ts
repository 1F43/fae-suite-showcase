import { navigation } from './navigation';
export { manual, type Product } from './navigation';

export const libraryNames = {
  ui: 'FAE UI',
  grid: 'FAE Grid',
  docking: 'FAE Docking',
  charts: 'FAE Charts',
  docs: 'FAE Docs',
} as const;

export const products = {
  ui: {
    ...navigation.ui, title: 'Build forms, menus and editors.',
    description: 'Start with a single input or wire up a complete editor. Use the same components in TypeScript, React, Vue, Angular and Web Components.',
    demo: 'UI components', hint: 'Use the same input, menu and dialog APIs across your application.',
    links: [
      ['Inputs and validation', 'form', 'Collect values, check them on submit and display feedback beside the field.', 'EditIcon'],
      ['Autocomplete', 'autocomplete', 'Filter options, load more results and select a match from the keyboard.', 'FilterIcon'],
      ['Application tabs', 'tabs', 'Group, reorder and close documents across a workspace.', 'ColumnsIcon'],
      ['Dialogs and sheets', 'sheet', 'Open a temporary view and resize it at snap points.', 'WindowIcon'],
      ['Image cropper', 'image-cropper', 'Select a region visually or enter precise pixel coordinates.', 'CameraIcon'],
      ['Styling', 'styling', 'Try a different accent or density on a live settings panel.', 'SettingsIcon'],
    ],
  },
  grid: {
    ...navigation.grid, title: 'From a table of records to a single setting.',
    description: 'Sort and edit large collections with Data Grid. Use Property Grid to inspect an object and change its settings.',
    demo: 'Data Grid and Property Grid', hint: 'Both grids support resizable columns, keyboard navigation and custom editors.',
    links: [
      ['Data Grid', 'data-grid', 'Group records, open details and try the 10,000-row dataset.', 'TableViewIcon'],
      ['Property Grid', 'property-grid', 'Edit a workspace through a searchable property sheet.', 'SettingsIcon'],
      ['Columns and editors', 'columns', 'Format a value, add a cell editor and commit changes.', 'ColumnsIcon'],
      ['Server-side filtering and remote data', 'data', 'Send filter and sort criteria to your API and load more rows with a cursor as you scroll.', 'ConnectionsIcon'],
      ['Layout and export', 'layout', 'Restore column choices and export selected or filtered records.', 'ExportIcon'],
      ['Property schemas', 'schema', 'Create dependent fields and use a custom editor.', 'EditIcon'],
    ],
  },
  docking: {
    ...navigation.docking, title: 'A workspace that fits the task.',
    description: 'Let users arrange panels, group tabs and move tools into floating windows. Save their layout for the next session.',
    demo: 'Docking workspace', hint: 'Compose nested layouts with resizable groups, auto-hide panels and floating windows.',
    links: [
      ['Playground', navigation.docking.playground, 'Switch between complete workspaces and experiment with layout changes.', 'PlayIcon'],
      ['Panels', 'panels', 'Register views and control what happens when a panel closes.', 'DockIcon'],
      ['Floating windows', 'windows', 'Move a group into another browser window and bring it back.', 'WindowIcon'],
      ['Layout tree', 'compact-grid', 'Compose resizable rows and columns with tab groups.', 'ColumnsIcon'],
      ['Persistence', 'persistence', 'Restore a workspace without losing its application data.', 'ResetIcon'],
      ['Frameworks', 'frameworks', 'Connect the workspace lifecycle to your framework.', 'ConnectionsIcon'],
    ],
  },
  charts: {
    ...navigation.charts, title: 'Explore data from every angle.',
    description: 'Plot time series, compare distributions and inspect 3D surfaces. Link views through shared selection and navigation tools.',
    demo: 'Interactive chart', hint: 'Connect series to your data and configure axes, tooltips and selection behavior.',
    links: [
      ['Line and area', 'line-area', 'Compare measurements with a baseline and inspect individual samples.', 'LineIcon'],
      ['Heatmap', 'heatmap', 'Reveal patterns across two categories with a color scale.', 'TableViewIcon'],
      ['Market charts', 'candlesticks', 'Display open, high, low and close values over time.', 'ChartIcon'],
      ['3D surface', 'surface', 'Inspect a grid of measurements from different viewpoints.', 'MoveIcon'],
      ['Linked panes', 'panes', 'Align several signals to the same time scale.', 'LinkIcon'],
      ['Custom painting', 'custom-painting', 'Draw annotations using the plot’s own coordinate system.', 'EditIcon'],
    ],
  },
  docs: {
    ...navigation.docs, title: 'Documentation with working examples.',
    description: 'Publish a searchable manual with topic navigation, live component examples and an API reference.',
    demo: 'Documentation reader', hint: 'Browse a topic or try an example directly inside the guide.',
    links: [
      ['Writing articles', 'authoring', 'Organize headings, add notes and link to another task.', 'EditIcon'],
      ['Live examples', 'examples', 'Mount a component inside an article and expose the source.', 'PlayIcon'],
      ['Theming', 'theming', 'Try a reading width, copy the CSS and adjust spacing for different screens.', 'SettingsIcon'],
      ['Configuration', 'configuration', 'Customize the navigation, page layout and site identity.', 'SettingsIcon'],
      ['Frameworks', 'frameworks', 'Mount a component inside an article and clean it up when readers leave.', 'ConnectionsIcon'],
      ['Publishing', 'publishing', 'Check the links and deploy the static build.', 'ExportIcon'],
    ],
  },
} as const;
