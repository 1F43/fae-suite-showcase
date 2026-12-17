/** Shows article configured with query, import, and ID. */

import { createDocsCodeBlock } from '@fae-suite/docs/example';

const sources = import.meta.glob('../docs/*.md', { query: '?raw', import: 'default' });

export function mount(host: HTMLElement, id: string) {
  let disposed = false;
  let block: ReturnType<typeof createDocsCodeBlock> | undefined;
  const name = id + '.md';
  void sources['../docs/' + name]().then(code => {
    if (!disposed) block = createDocsCodeBlock(host, { files: [{ name, code: String(code) }], wrap: true });
  }).catch(() => {
    if (!disposed) host.textContent = 'Could not load this article’s Markdown. Refresh to retry.';
  });
  return () => { disposed = true; block?.dispose(); };
}
