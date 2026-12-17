/** Loads and mounts the sample view for the currently selected product. */

import type { Product } from './products';

export async function mount(host: HTMLElement, key: Product) {
  switch (key) {
    case 'ui': return (await import('./ui-showcase')).mount(host);
    case 'grid': return (await import('./project-preview')).mount(host);
    case 'charts': return (await import('./heatmap-preview')).mount(host);
    case 'docking': return (await import('./example-workspace')).mount(host);
    case 'docs': return (await import('./guide-preview')).mount(host);
  }
}
