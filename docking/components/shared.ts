/** Shows components shared with change handling in a working example. */

import type { BrowserDock, DockWorkspaceOptions, DockPanelOptions } from '@fae-suite/docking';
import { createTextArea } from '@fae-suite/ui/dom';

export const initialPanels: DockPanelOptions[] = [
  { id: 'Editor' },
  { id: 'Outline', position: { referencePanel: 'Editor', direction: 'right' } },
];
export type Settings = Pick<DockWorkspaceOptions, 'closeBehavior' | 'keyboardShortcuts' | 'appearance'>;
export type MountExample = (
  host: HTMLElement,
  ready: (dock: BrowserDock) => void,
  settings?: Settings,
) => (() => void) | Promise<() => void>;
if (!customElements.get('demo-draft')) {
  customElements.define('demo-draft', class extends HTMLElement {
    private value = 'First draft\n\nMove this editor to another group or float it, then return to your draft.';
    private editor?: ReturnType<typeof createTextArea>;

    connectedCallback() {
      this.editor ??= createTextArea(this, { label: 'Draft', value: this.value, onChange: (value) => { this.value = value; } });
    }

    disconnectedCallback() {
      queueMicrotask(() => {
        if (!this.isConnected) {
          this.editor?.dispose();
          this.editor = undefined;
        }
      });
    }
  });
}
