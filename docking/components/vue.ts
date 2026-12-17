/** Mounts the shared docking example through the Vue adapter and reports when it is ready. */

import { createApp, h } from 'vue';
import { DockWorkspace } from '@fae-suite/docking/vue';
import { initialPanels, type MountExample } from './shared';

const Editor = () => h('demo-draft');
const Outline = () =>
  h(
    'ol',
    ['Introduction', 'Findings', 'Next steps'].map((label) => h('li', label)),
  );

export const mount: MountExample = (host, ready, settings = {}) => {
  const app = createApp({
    render: () => h(DockWorkspace, { components: { Editor, Outline }, initialPanels, ...settings, onReady: ready }),
  });
  app.mount(host);
  return () => app.unmount();
};
