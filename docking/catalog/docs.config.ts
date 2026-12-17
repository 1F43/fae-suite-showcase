/** Sets the docking manual routes and navigation for the documentation reader. */

import { defineConfig } from '@fae-suite/docs';

export default defineConfig({
  title: 'Docking',
  base: '/docking/',
  headerLinks: [{ label: 'Open Playground', href: '/playground.html' }],
  examples: {
    'view-source': './exampleSource.ts',
    ...Object.fromEntries(["acquisition","grid","floating","windows","split","layout-grid","pane","quick-start"].map(id => [id, './preview.ts'])),
  },
  navigation: [
    { label: 'Get started', pages: ['index', 'getting-started', 'frameworks', 'workspace'] },
    { label: 'Workspaces', pages: ['compact-grid', 'panels', 'tabs', 'acquisition'] },
    { label: 'Windows and state', pages: ['floating', 'windows', 'persistence', 'customization'] },
    { label: 'Layout components', pages: ['splitview', 'gridview', 'paneview', 'splitter'] },
    { label: 'Reference', pages: ['workspace-api', 'panel-api'] },
  ],
});
