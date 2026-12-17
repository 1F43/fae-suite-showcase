/** Maps packages to their guides and the live examples readers can open from them. */

export const packageGuides = {
  core: {
    imports: 'Use @fae-suite/core/state for controlled values and request coordination, @fae-suite/core/locale for formatting, and focused entries such as @fae-suite/core/navigation or @fae-suite/core/scroll for browser behavior.',
    server: 'Run state and locale helpers in Node. Attach browser primitives only after you have the corresponding DOM host.',
    styles: 'Import @fae-suite/core/styles.css for the shared browser styles, or load the stylesheet for the primitive you use.',
    check: 'Open the state example and click the page size twice. The value should go from 25 to 75. If it does not, check that the mount uses a stable view instance and that its host exists.',
    example: ['Try the page size example', '/core/#change-the-page-size'],
  },
  ui: {
    imports: 'Use @fae-suite/ui for the DOM components, or choose a focused entry such as @fae-suite/ui/combo-box, @fae-suite/ui/file-tree, @fae-suite/ui/temporal-picker or @fae-suite/ui/application-tabs. Append /react, /vue, /angular or /element to a component name for its adapter, for example @fae-suite/ui/checkbox/vue. Individual React icons use the same pattern, such as @fae-suite/ui/close-icon/react.',
    server: 'The JavaScript imports work without a stylesheet loader on the server. DOM-backed components render a host. Keep essential text in the page HTML and mount the component after the host exists. Angular applications still use their Angular compiler and linker.',
    styles: 'Browser-aware bundlers load styles with the components. For an explicit stylesheet import use @fae-suite/ui/styles.css for all components or the matching component file such as @fae-suite/ui/combo-box.css. Load these in the client or stylesheet pipeline.',
    check: 'Try rendering a favorite button with the adapter used by your app. The browser should apply the shared component theme and activating the button should update the pressed state. If it renders as unstyled HTML, check that your bundler uses the browser entry or imports the stylesheet explicitly.',
    example: ['Run an icon button example', '/ui/icon-button/'],
  },
  grid: {
    imports: 'Use @fae-suite/grid for both grids. Choose @fae-suite/grid/data-grid or @fae-suite/grid/property-grid for one grid. Both offer /react, /vue, /angular and /element entries. Use @fae-suite/grid/data for models. For optional file export, import the format you need from @fae-suite/grid/export/csv, @fae-suite/grid/export/json, @fae-suite/grid/export/pdf or @fae-suite/grid/export/xlsx and register it in the grid options.',
    server: 'Prepare data on the server and render a stable, sized host. The browser measures rows and mounts the editors. Supply ordinary table HTML separately when rows must be readable before JavaScript runs.',
    styles: 'Browser imports load grid styles. For manual CSS bundling choose @fae-suite/grid/styles.css, @fae-suite/grid/data-grid.css or @fae-suite/grid/property-grid.css.',
    check: 'Render the grid host with a defined height before adding your first rows. If the toolbar is visible but no rows render, inspect the grid viewport height and check the shape of one row before adding virtualization or data-source options.',
    example: ['Configure an editable table', '/grid/columns/'],
  },
  docking: {
    imports: 'Use @fae-suite/docking for a workspace, @fae-suite/docking/layout for tree operations, @fae-suite/docking/views for split, grid and pane views, or @fae-suite/docking/splitter for the resize handle. Use /dock-workspace, /gridview, /paneview or /splitview with /vue, /react or /angular. The workspace and splitter also support /element.',
    server: 'Build the layout tree on the server. Render a host with an explicit height, then attach the workspace in the browser. Dispose it before the host is removed.',
    styles: 'Load @fae-suite/docking/theme.css for the default theme and @fae-suite/docking/styles.css for the workspace. A standalone handle can use @fae-suite/docking/splitter.css.',
    check: 'Mount a workspace with two registered panel types and test resizing on the client. If you see a pane but cannot interact with it, confirm that the browser mounted the workspace and loaded the layout CSS. Close an instance to check that its content cleanup runs.',
    example: ['Mount a two-panel workspace', '/docking/getting-started/'],
  },
  charts: {
    imports: 'Use @fae-suite/charts-core for the full chart primitives or import /data, /scales or /loading directly. Controls include /legend, /range-navigator, /chart-panes and /interaction-tools, each with a .css entry. Use @fae-suite/charts-cartesian for Cartesian charts. Heatmaps and dashboards have /heatmap and /dashboard entries. Use @fae-suite/charts-spatial for 3D charts, or import its /canvas, /fields, /surface and /webgl entries independently. Dashboard builders are available individually under /dashboard, including /dashboard/category and /dashboard/pie.',
    server: 'Prepare series, scales and summaries on the server. Render a sized host with a text summary. Canvas creation, measurement and pointer input start in the browser.',
    styles: 'Load @fae-suite/charts-core/styles.css for standalone chart controls. For Cartesian charts use @fae-suite/charts-cartesian/styles.css, which includes the chart controls and tooltip styles. Use @fae-suite/charts-spatial/styles.css for 3D views.',
    check: 'Start with a series of two known observations and a sized container. The axes and pointer readout should agree with those values. If a server import pulls in a browser renderer, move the chart mount into a client hook and keep the data preparation in a separate module.',
    example: ['Draw a line chart', '/charts/'],
  },
  docs: {
    imports: 'Use @fae-suite/docs for configuration, @fae-suite/docs/server for compilation and HTML rendering, @fae-suite/docs/reader for page navigation and search, @fae-suite/docs/catalog for an embedded catalog, and @fae-suite/docs/example for live examples. Individual parts include /props-panel, /preview, /code-block and /live-code-block.',
    server: 'Compile Markdown and render complete articles on the server or at build time. The browser adds search, navigation and live examples. Keep server imports out of client bundles.',
    styles: 'Load @fae-suite/docs/styles.css for the full reader. Theme values live in @fae-suite/docs/theme.css. The preview layout is available from @fae-suite/docs/example.css.',
    check: 'Compile a manual with two articles, then open the second route directly. It should contain the article before JavaScript executes. Activate search after the reader mounts. A request for a server entry from the browser usually means compilation and client enhancement were imported into the same entry module.',
    example: ['Compile and publish a manual', '/docs/publishing/'],
  },
} as const;
