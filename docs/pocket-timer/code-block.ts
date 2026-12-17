/** Shows the timer implementation in a reader code block and mounts its preview. */

import { createLiveDocsCodeBlock, createDocsPreview } from '@fae-suite/docs/example';
import type { CodeBlockSettings } from '@fae-suite/ui/dom';
import { fileGroups, shared } from './timer-example';
import { mount as mountTimer } from './timer';

export function mount(host: HTMLElement) {
  const preview = createDocsPreview(host);
  const timer = mountTimer(preview.stage);
  const props = preview.props;
  let groups = true;
  const options: CodeBlockSettings = {
    previewPlacement: 'top', fileSelector: 'menu', defaultView: 'preview',
    copy: true, lineNumbers: true, wrap: false, maxHeight: 384,
  };
  props.toggle('Framework selector', groups, enabled => { groups = enabled; });
  props.select('File selector', 'menu', [
    { value: 'tabs', label: 'File tabs' }, { value: 'menu', label: 'File menu' },
  ], value => { options.fileSelector = value; });
  props.select('Preview placement', 'top', [
    { value: 'top', label: 'Above' }, { value: 'bottom', label: 'Below' },
    { value: 'start', label: 'Start' }, { value: 'end', label: 'End' }, { value: 'tabs', label: 'Tabs' },
  ], value => { options.previewPlacement = value; });
  props.toggle('Copy button', true, value => { options.copy = value; });
  props.toggle('Line numbers', true, value => { options.lineNumbers = value; });
  props.toggle('Wrap lines', false, value => { options.wrap = value; });
  props.toggle('Syntax highlighting', true, value => { options.highlight = value ? undefined : false; });
  props.number('Maximum height (px)', 384, { min: 100, max: 720, step: 16 }, value => { options.maxHeight = value; });
  props.number('Collapse after lines', 0, { min: 0, max: 100 }, value => { options.collapseAfter = value || undefined; });

  const dispose = createLiveDocsCodeBlock(host, preview, () => {
    const code = `import { createCodeBlock, type CodeFile, type CodeFileGroup } from '@fae-suite/ui/dom';
import { mount } from './timer';

export function showTimer(host: HTMLElement, ${groups ? 'fileGroups: CodeFileGroup[]' : 'files: CodeFile[]'}) {
  const block = createCodeBlock(host, {
    ${groups ? 'fileGroups' : 'files'},
    preview: mount,
    ...${JSON.stringify(options, null, 2).replaceAll('\n', '\n    ')} as const,
  });
  return block.dispose;
}`;
    const file = { name: 'code-block.ts', code };
    return {
      ...options, files: [...shared, file],
      fileGroups: groups ? fileGroups.map(group => ({ ...group, files: [...group.files, file] })) : undefined,
    };
  }, 'code-block.ts');
  return () => { timer(); dispose(); };
}
