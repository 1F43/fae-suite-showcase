/** Defines preview settings fields for direction, second direction, and ratio. */

import type { Settings } from './components/shared';
import type { BrowserDock, DockAppearance, LayoutViewOptions } from '@fae-suite/docking';

export interface ViewSettings extends LayoutViewOptions {
  direction?: 'row' | 'column';
  secondDirection?: 'row' | 'column';
  ratio?: number;
  secondRatio?: number;
  expanded?: boolean;
}

export interface PreviewSettings extends Settings {
  view?: ViewSettings;
}

type Frame = Element & { dockPreview?: PreviewSettings };

export function updatePreview(frame: HTMLIFrameElement, settings: PreviewSettings) {
  const previous = (frame as Frame).dockPreview;
  (frame as Frame).dockPreview = settings;
  if (previous && (previous.keyboardShortcuts !== settings.keyboardShortcuts ||
    previous.closeBehavior !== settings.closeBehavior)) {
    frame.contentWindow?.location.reload();
    return;
  }
  frame.contentDocument?.dispatchEvent(new Event('dock-preview'));
}

export function previewSettings() {
  return (window.frameElement as Frame | null)?.dockPreview;
}

export function connectPreview(current: () => BrowserDock, defaults?: Readonly<DockAppearance>) {
  if (!previewSettings()) return () => {};
  const initial = defaults ?? current().options;
  let previous: Partial<DockAppearance> = {};
  function apply() {
    const next = previewSettings()?.appearance ?? {};
    const reset = Object.fromEntries(Object.keys(previous).map(key => [key, initial[key as keyof DockAppearance]]));
    current().setOptions({ ...reset, ...next });
    previous = next;
  }
  apply();
  document.addEventListener('dock-preview', apply);
  return () => document.removeEventListener('dock-preview', apply);
}
