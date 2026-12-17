/** Mounts the button example using the browser component API. */

import { createIconButton, createIconToggleButton } from '@fae-suite/ui';
import { mountGallery } from './mount';
import type { Options } from './model';

export function mountExample(host: HTMLElement, options?: Options) {
  return mountGallery(host, createIconButton, createIconToggleButton, options);
}
