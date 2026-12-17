/** Mounts the selected preview and manages its host. */

import { createDocsPreview, createLiveDocsCodeBlock } from '@fae-suite/docs/example';
import { createFilter } from './filter';
import { viewGroups } from '../../src/source/views';
import source from './filter.ts?raw';
import './filter.css';
import styles from './filter.css?raw';

export function mount(host: HTMLElement) {
  const preview = createDocsPreview(host);
  const settings = { matchCase: false, limit: 4 };
  const filter = createFilter(preview.stage, settings);
  preview.props.toggle('Match case', settings.matchCase, value => {
    settings.matchCase = value;
    filter.update(settings);
  });
  preview.props.number('Limit', settings.limit, { min: 1, max: 4, step: 1 }, value => {
    settings.limit = value;
    filter.update(settings);
  });
  const stop = createLiveDocsCodeBlock(host, preview, () => ({
    fileGroups: viewGroups([
      { name: 'view.ts', code: `import './filter.css';
import { createFilter } from './filter';

export function mount(host: HTMLElement) {
  const filter = createFilter(host, ${JSON.stringify(settings, null, 2).replaceAll('\n', '\n  ')});
  return () => filter.dispose();
}` },
      { name: 'filter.ts', code: source },
      { name: 'filter.css', code: styles },
    ]),
  }), 'view.ts');
  return () => { filter.dispose(); stop(); };
}
