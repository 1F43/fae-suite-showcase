/** Connects catalog and preview for component. */

import './examples/preview.css';
import { componentOutline, createComponentExample, docsFramework } from '@fae-suite/docs/example';
import type { Example, Variants } from 'virtual:showcase-examples';
import { createPreview } from './preview';
import { createSourceView } from './source/view';

export function mount(host: HTMLElement, id: string, item: Example, runtime: Variants) {
  host.dataset.component = id;
  const prefix = host.id === 'preview' ? '' : id + '-';
  const example = createComponentExample(host, {
    api: item.api, tip: item.tip, rows: item.rows, fields: item.fields,
    async load(framework, signal) {
      signal.throwIfAborted();
      return createPreview(framework, await runtime[framework].load());
    },
  });
  if (prefix) {
    for (const heading of host.querySelectorAll('.docs-example-info h2, .docs-example-api h2')) {
      const subheading = host.ownerDocument.createElement('h3');
      subheading.append(...heading.childNodes);
      heading.replaceWith(subheading);
    }
  }
  const source = createSourceView(example.source, docsFramework(), next => void example.show(next), example.preview, runtime);
  const unsubscribe = example.options.subscribe(() => source.updateProps(example.options.read()));
  const fragment = location.hash;
  const waiting = new AbortController();
  const cancel = () => waiting.abort();
  const jump = ['interaction', 'api-reference', 'integration', 'related'].some(section => fragment === '#' + prefix + section);
  if (jump) {
    for (const event of ['pointerdown', 'wheel', 'touchstart', 'keydown'])
      window.addEventListener(event, cancel, { once: true, passive: true, signal: waiting.signal });
  }
  void Promise.all([source.show(example.options.read()), example.show(docsFramework())]).then(() => {
    if (!waiting.signal.aborted && jump && location.hash === fragment && host.isConnected)
      document.getElementById(fragment.slice(1))?.scrollIntoView();
    cancel();
  });
  for (const { selector, slug } of componentOutline) {
    const target = selector === ':scope' ? host : host.querySelector<HTMLElement>(selector)!;
    target.id = prefix + slug;
    target.tabIndex = -1;
  }
  return () => { cancel(); unsubscribe(); source.dispose(); example.dispose(); };
}
