/** Shows how to configure typescript with panels. */

import { createDock } from '@fae-suite/docking';
import { initialPanels, type MountExample } from './shared';

export const mount: MountExample = (host, ready, settings = {}) => {
  const dock = createDock(host, {
    initialPanels, ...settings,
    panels: {
      Editor: {
        mount(body) {
          body.append(body.ownerDocument.createElement('demo-draft'));
        },
      },
      Outline: {
        mount(body) {
          body.textContent = 'Introduction · Findings · Next steps';
        },
      },
    },
  });
  ready(dock);
  return () => dock.dispose();
};
