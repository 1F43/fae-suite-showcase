/** Builds source tabs for the documentation preview, filter, and step examples. */

import { createDocsCodeBlock } from '@fae-suite/docs/example';
import preview from './examples/preview.ts?raw';
import filter from './examples/filter.ts?raw';
import steps from './examples/steps.ts?raw';
import views from '../src/source/views.ts?raw';
import { viewGroups } from '../src/source/views';

export function mount(host: HTMLElement, id: string) {
  const block = createDocsCodeBlock(host, id === 'examples' ? {
    fileGroups: viewGroups([
      { name: 'steps.ts', code: "import './steps.css';\n" + steps },
      { name: 'steps.css', code: '.docs-example-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; }\n' },
    ], 'steps'),
  } : {
    files: [
      { name: 'preview.ts', code: preview.replace('../../src/source/views', './views') },
      { name: 'filter.ts', code: filter },
      { name: 'views.ts', code: views },
    ],
  });
  return () => block.dispose();
}
