/** Mounts the shared docking example through the React adapter and reports when it is ready. */

import React from 'react';
import { createRoot } from 'react-dom/client';
import { DockWorkspace } from '@fae-suite/docking/react';
import { initialPanels, type MountExample } from './shared';

function Editor() {
  return React.createElement('demo-draft');
}
function Outline() {
  return (
    <ol>
      <li>Introduction</li>
      <li>Findings</li>
      <li>Next steps</li>
    </ol>
  );
}

export const mount: MountExample = (host, ready, settings = {}) => {
  const root = createRoot(host);
  root.render(
    <DockWorkspace components={{ Editor, Outline }} initialPanels={initialPanels} {...settings} onReady={ready} />,
  );
  return () => root.unmount();
};
