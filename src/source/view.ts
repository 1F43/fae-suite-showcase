/** Renders copyable example source and handles framework changes. */

import type { CodeFile } from '@fae-suite/ui';
import { createDocsCodeBlock, frameworkGroups, type Framework, type OptionValues } from '@fae-suite/docs/example';
import type { Variants, SourceBundle } from 'virtual:showcase-examples';

import { withStartup } from './startup';

const propsDeclaration = /^(const exampleProps(?:: ExampleProps)? = )\{[\s\S]*?^\}/m;

export function createSourceView(
  host: HTMLElement, initial: Framework, onFrameworkChange: (framework: Framework) => void,
  preview: (panel: HTMLElement) => void, examples: Variants,
) {
  const code = createDocsCodeBlock(host, { preview, copy: false });
  const bundles = new Map<Framework, SourceBundle>();
  const failed = new Set<Framework>();
  let version = 0, framework = initial;
  let values: OptionValues = {}, forcedFile: string | undefined, revealProps = false, edited = false;

  function propsFile(bundle?: SourceBundle) {
    return bundle && Object.keys(bundle.files).find(name => propsDeclaration.test(bundle.files[name]));
  }

  function showFiles() {
    const current = bundles.get(framework);
    const optionsFile = propsFile(current);
    code.update({
      fileGroups: frameworkGroups(value => {
        const bundle = bundles.get(value);
        const files: CodeFile[] = bundle ? Object.entries(bundle.files).map(([name, original]) => ({
          name,
          code: value === framework && name === optionsFile && Object.keys(values).length
            ? original.replace(propsDeclaration, (_, prefix) => {
              const fields = Object.entries(values).map(([key, setting]) =>
                '  ' + (/^[$\w]+$/.test(key) ? key : JSON.stringify(key)) + ': ' + JSON.stringify(setting) + ',');
              return prefix + '{\n' + fields.join('\n') + '\n}';
            })
            : original,
        })) : [{ name: '', code: failed.has(value) ? 'Source could not be loaded.' : 'Loading source…' }];
        return { files, defaultFile: bundle?.entry };
      }),
      activeGroup: framework,
      preview,
      activeFile: forcedFile,
      copy: !!current,
      onFileChange() {
        if (forcedFile === undefined) return;
        forcedFile = undefined;
        showFiles();
      },
      onGroupChange(value) {
        framework = value as Framework;
        forcedFile = edited ? propsFile(bundles.get(framework)) : undefined;
        revealProps = edited && !bundles.has(framework);
        onFrameworkChange(framework);
        void load();
      },
    });
  }

  async function load() {
    const revision = ++version;
    const next = framework;
    const loaded = bundles.has(next);
    failed.delete(next);
    host.toggleAttribute('aria-busy', !loaded);
    showFiles();
    if (loaded) return;
    try {
      const source = await examples[next].source();
      if (revision !== version) return;
      bundles.set(next, withStartup(next, source));
      if (revealProps) forcedFile = propsFile(source);
      revealProps = false;
    } catch {
      if (revision !== version) return;
      failed.add(next);
    } finally {
      if (revision === version) {
        host.removeAttribute('aria-busy');
        showFiles();
      }
    }
  }

  return {
    dispose() { version++; code.dispose(); },
    show(defaults: OptionValues) {
      values = defaults;
      edited = false;
      bundles.clear();
      failed.clear();
      forcedFile = undefined;
      revealProps = false;
      return load();
    },
    updateProps(next: OptionValues) {
      edited = true;
      values = next;
      const bundle = bundles.get(framework);
      forcedFile = propsFile(bundle);
      if (bundle) showFiles();
      else revealProps = true;
    },
  };
}
