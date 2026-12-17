/** Shows element with ce handling in a working example. */

import '@fae-suite/docking/element';
import type { DockWorkspaceElement } from '@fae-suite/docking/element';
import { initialPanels, type MountExample } from './shared';

export const mount: MountExample = (host, ready, settings = {}) => {
  const workspace = document.createElement('ui-workspace') as DockWorkspaceElement;
  workspace.style.height = '100%';
  workspace.options = settings;
  workspace.initialPanels = initialPanels;
  workspace.innerHTML = `<template data-panel="Editor"><demo-draft></demo-draft></template>
    <template data-panel="Outline"><ol><li>Introduction</li><li>Findings</li><li>Next steps</li></ol></template>`;
  workspace.addEventListener('ready', () => {
    ready(workspace.api!);
  }, { once: true });
  host.append(workspace);
  return () => workspace.remove();
};
