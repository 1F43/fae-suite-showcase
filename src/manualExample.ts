/** Resolves a manual example to the preview and source that readers can open. */

import { createDocsCodeBlock } from '@fae-suite/docs/example';
import { viewGroups } from './source/views';

export function manualExample(files: Record<string, string>) {
  const source = Object.entries(files).map(([name, code]) => ({ name, code }));
  return (host: HTMLElement) => {
    const block = createDocsCodeBlock(host, { fileGroups: viewGroups(source) });
    return () => block.dispose();
  };
}
