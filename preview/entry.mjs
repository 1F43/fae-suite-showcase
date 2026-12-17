/** Shows entry configured with example, layout, and entry. */

import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import { parse, compileScript } from 'vue/compiler-sfc';
import { declarativeSource, usesNativeModel } from './declarative.mjs';
import { exampleOptions, liveOptionType, optionDeclarations } from './options.mjs';
import { transformWithEsbuild } from 'vite';

const root = new URL('../src/', import.meta.url);
const examples = new URL('examples/', root);
const prefix = '\0showcase-example:';
const read = (url) => readFileSync(url, 'utf8').replaceAll('\r\n', '\n');

const navigationKind = id => id === 'hamburger-menu' ? 'hamburger' : id === 'sidebar-navigation' ? 'sidebar' : undefined;
const nativeExample = id => navigationKind(id) ? 'navigation-rail.ts' : id + '.ts';
const motionDemos = new Set(['tab-selector', 'progress-bar', 'checkbox', 'checkbox-group', 'dialog', 'sheet', 'tab-styles']);
const exampleStyles = id => new URL('styles/' +
  (navigationKind(id) ? 'navigation-rail' : motionDemos.has(id) && id !== 'sheet' ? 'motion-demos'
    : id) + '.css', examples);

function exampleStyleFiles(id, live) {
  const path = exampleStyles(id);
  const layout = [existsSync(path) ? read(path) : '',
    id === 'toolbar-dropdown' ? read(new URL('styles/reading-filters.css', examples)) : '', id === 'sheet' ? read(new URL('styles/motion-demos.css', examples)) : ''].filter(Boolean).join('\n');
  if (live) return { 'styles.css': layout };
  const shared = read(new URL('preview.css', examples));
  return { 'example.css': layout ? shared + '\n' + layout : shared };
}

export function exampleSource(id, framework, live = false) {
  if (framework !== 'typescript' || usesNativeModel(id))
    return declarativeSource(id, framework, () => exampleStyleFiles(id, live), live);
  const demo = read(new URL(nativeExample(id), examples));
  const helperImport = /^import \{ (.+) \} from '\.\.\/view';\n/m;
  const used = new Set(demo.match(helperImport)?.[1].split(', ') ?? []);
  const functions = [...read(new URL('view.ts', root)).matchAll(/^export function (\w+)[\s\S]*?^}/gm)];
  for (const name of used) {
    const implementation = functions.find(match => match[1] === name)?.[0];
    if (!implementation) throw new Error('Missing demo helper ' + name);
    if (/\bel\(/.test(implementation)) used.add('el');
  }
  const helpers = functions.filter(match => used.has(match[1])).map(match => match[0]).join('\n\n');
  const styleFiles = exampleStyleFiles(id, live);
  const styleFile = Object.keys(styleFiles)[0];
  const implementation = demo.replace(helperImport, (_, names) => "import { " + names + " } from './elements';\n")
    .replace('export function mount(', 'function renderExample(').trimEnd();
  const spec = exampleOptions[id];
  const configurable = Boolean(live && spec);
  const kind = navigationKind(id);
  const kindArg = kind ? ', ' + JSON.stringify(kind) : '';
  const updateInPlace = id === 'data-grid' || id === 'property-grid' || id === 'tabs' || !!kind;
  const source = [styleFile && "import './" + styleFile + "';", optionDeclarations(spec, live), configurable && liveOptionType,
    implementation, `export function mountExample(host: HTMLElement${configurable ? ', exampleOptions?: ExampleOptionState' : ''}) {
  const surface = host.ownerDocument.createElement('div');
  surface.className = 'example-surface';
  host.append(surface);
  ${configurable ? `const settings = () => ({ ...exampleProps, ...exampleOptions?.read() });
  ${updateInPlace ? `const dispose = renderExample(surface, settings()${kindArg});
  const stopOptions = exampleOptions?.subscribe(() => dispose.updateOptions(settings()));` : `let dispose = renderExample(surface, settings());
  const stopOptions = exampleOptions?.subscribe(() => {
    dispose();
    surface.replaceChildren();
    dispose = renderExample(surface, settings());
  });`}` : `const dispose = renderExample(surface${spec ? ', exampleProps' : ''}${kindArg});`}
  return () => { try { ${configurable ? 'stopOptions?.(); ' : ''}dispose(); } finally { surface.remove(); } };
}`].filter(Boolean).join('\n\n') + '\n';
  const elements = helpers ? { 'elements.ts': helpers + '\n' } : {};
  return { entry: 'index.ts', files: { 'index.ts': source, ...elements, ...styleFiles } };
}

export function previewExamples() {
  return {
    name: 'showcase-example-source',
    resolveId(id, importer) {
      if (importer?.startsWith(prefix) && id.startsWith('./')) {
        const [name, framework] = importer.slice(prefix.length).split(':');
        const file = id.slice(2);
        return prefix + name + ':' + framework + ':' + (file.includes('.') ? file : file + '.ts');
      }
      if (id.startsWith('virtual:showcase-example:')) return prefix + id.slice('virtual:showcase-example:'.length);
    },
    async load(id) {
      if (!id.startsWith(prefix)) return;
      const [name, variant, file] = id.slice(prefix.length).split(':');
      const framework = variant.split('?')[0];
      this.addWatchFile(fileURLToPath(new URL('view.ts', root)));
      const sources = usesNativeModel(name) ? ['preview.css'] : [nativeExample(name), 'preview.css'];
      for (const nameToWatch of sources)
        this.addWatchFile(fileURLToPath(new URL(nameToWatch, examples)));
      if (name === 'toolbar-dropdown') this.addWatchFile(fileURLToPath(new URL('styles/reading-filters.css', examples)));
      if (existsSync(exampleStyles(name))) this.addWatchFile(fileURLToPath(exampleStyles(name)));
      const bundle = exampleSource(name, framework, !variant.endsWith('?source'));
      if (variant.endsWith('?source')) return 'export default ' + JSON.stringify(bundle) + ';';
      const source = bundle.files[file ?? bundle.entry];
      if (source === undefined) throw new Error('Unknown example file ' + file);
      const options = { tsconfigRaw: { compilerOptions: { experimentalDecorators: true, jsx: 'react-jsx' } } };
      if (file === 'styles.css') return source;
      if (file) return file.endsWith('.ts') ? transformWithEsbuild(source, file, options) : source;
      if (framework === 'vue') {
        const parsed = parse(source, { filename: name + '.vue' });
        if (parsed.errors.length) throw new Error(parsed.errors.join('\n'));
        return transformWithEsbuild(compileScript(parsed.descriptor, { id: name, inlineTemplate: true }).content, name + '.ts', options);
      }
      if (framework === 'element') {
        const markup = source.slice(source.indexOf('<body>') + 6, source.indexOf('<script type="module"')).trim();
        const optionsArg = exampleOptions[name] ? ', exampleOptions' : '';
        return bundle.files['index.js'].replace(/^connectExample\(.*\);$/m,
          'export const connectExampleHost = (host' + optionsArg + ') => connectExample(host, createModel, bindings' + optionsArg + ');') +
          '\nimport "./styles.css";\nexport { connectExampleHost as connectExample };\nexport const markup = ' + JSON.stringify(markup) + ';';
      }
      return transformWithEsbuild(source, bundle.entry, options);
    },
  };
}
