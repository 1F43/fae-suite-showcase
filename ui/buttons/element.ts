/** Provides markup and connect example for element. */

import { defineIconButton, defineIconToggleButton, type IconButtonElement, type IconToggleButtonElement } from '@fae-suite/ui/element';
import { mountGallery } from './mount';
import type { Options } from './model';

defineIconButton();
defineIconToggleButton();

export const markup = '<div></div>';
export function connectExample(host: HTMLElement, options?: Options) {
  return mountGallery(host,
    (parent, settings) => {
      const button = document.createElement('ui-icon-button') as IconButtonElement;
      button.settings = settings;
      parent.append(button);
      return { update(next) { button.settings = next; }, dispose() { button.remove(); } };
    },
    (parent, settings) => {
      const button = document.createElement('ui-icon-toggle-button') as IconToggleButtonElement;
      button.settings = settings;
      parent.append(button);
      return { update(next) { button.settings = next; }, dispose() { button.remove(); } };
    }, options);
}
