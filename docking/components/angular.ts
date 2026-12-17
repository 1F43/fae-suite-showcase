/** Mounts the shared docking example through the Angular adapter and reports when it is ready. */

import '@angular/compiler';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, InjectionToken, provideZonelessChangeDetection } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { DockWorkspace } from '@fae-suite/docking/angular';
import type { BrowserDock } from '@fae-suite/docking';
import { initialPanels, type MountExample, type Settings } from './shared';

@Component({
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: '<demo-draft></demo-draft>',
})
class Editor {}

@Component({
  standalone: true,
  template: '<ol><li>Introduction</li><li>Findings</li><li>Next steps</li></ol>',
})
class Outline {}

const configuration = new InjectionToken<Settings>('Workspace settings');
const ready = new InjectionToken<(dock: BrowserDock) => void>('Example ready');
@Component({
  standalone: true,
  imports: [DockWorkspace],
  template:
    '<dock-workspace [components]="components" [initialPanels]="panels" [appearance]="settings.appearance" [keyboardShortcuts]="settings.keyboardShortcuts ?? true" [closeBehavior]="settings.closeBehavior" (ready)="onReady($event)" />',
})
class Example {
  readonly components = { Editor, Outline };
  readonly settings = inject(configuration);
  readonly panels = initialPanels;
  readonly onReady = inject(ready);
}

export const mount: MountExample = async (host, onReady, settings = {}) => {
  const app = await createApplication({
    providers: [provideZonelessChangeDetection(), { provide: ready, useValue: onReady }, { provide: configuration, useValue: settings }],
  });
  app.bootstrap(Example, host);
  return () => app.destroy();
};
