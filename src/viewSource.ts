/** Displays the source files associated with the selected showcase view. */

import { createDocsCodeBlock, frameworkGroups } from '@fae-suite/docs/example';
import { viewGroups } from './source/views';

type Sources = Record<string, { files: Record<string, string>; markup?: string }>;

export function mount(host: HTMLElement, id: string, sources: Sources) {
  const filesFor = (key: string) => Object.entries(sources[key].files).map(([name, code]) => ({ name, code }));
  const fileGroups = host.dataset.example === 'guide-files'
    ? frameworkGroups(value => ({ files: filesFor(id + ':' + value) }))
    : viewGroups(filesFor(id), 'view', 'mount', sources[id].markup);
  const block = createDocsCodeBlock(host, { fileGroups });
  return () => block.dispose();
}
