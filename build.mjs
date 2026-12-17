/** Compiles and bundles the package entry points. */

import { build as bundle } from 'esbuild';
import { build } from 'vite';
import { previewExamples } from './preview/entry.mjs';
import { angularPreviews } from './preview/angular.mjs';
import { controlStyles } from './preview/styles.mjs';
import { exampleOptions } from './preview/options.mjs';
import { typeTables } from './preview/type-tables.mjs';
import { realpathSync, readFileSync, mkdirSync, writeFileSync, copyFileSync, cpSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

const here = import.meta.dirname;
const path = file => resolve(here, file).replaceAll('\\', '/');
const dist = path('dist');
const dock = path('docking');
const siteBase = process.env.SITE_BASE || '/';
if (!/^\/(?:[\w.-]+\/)*$/.test(siteBase)) throw Error('Expected a site path with leading and trailing slashes');
const output = (file, data) => {
  const target = resolve(dist, file);
  if (siteBase !== '/' && file.endsWith('.html')) {
    // Vite prefixes bundled assets. The manuals and landing pages also supply their own links.
    data = data.replace(/(\s(?:href|src)="|content="0;url=)(\/(?!\/)[^"]*)/g,
      (match, attribute, url) => url.startsWith(siteBase) ? match : attribute + siteBase + url.slice(1));
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, data);
};

await bundle({
  entryPoints: [path('pages.ts')], outfile: path('.cache/pages.mjs'),
  external: ['@fae-suite/docs', '@fae-suite/docs/*'],
  platform: 'node', bundle: true, format: 'esm', target: 'node22',
});
const { generate, titles, manualTitles, compile, renderLanding, examples: catalog, componentSettings, publicTypeNotes, iconButtonPages, componentGuideRedirects } = await import('./.cache/pages.mjs');
const selected = process.argv[2];
if (selected && !['suite', ...Object.keys(manualTitles)].includes(selected)) throw Error('Unknown product ' + selected);

const installed = name => realpathSync(path('node_modules/' + name)).replaceAll('\\', '/');
const alias = [];
const readerAliases = [];
const { dependencies } = JSON.parse(readFileSync(path('package.json'), 'utf8'));
for (const dependency of Object.keys(dependencies)) {
  if (!dependency.startsWith('@fae-suite/core'.split('/')[0] + '/')) continue;
  const dir = installed(dependency);
  const pkg = JSON.parse(readFileSync(path(dir + '/package.json'), 'utf8'));
  for (const [key, entry] of Object.entries(pkg.exports)) {
    if (key.includes('*')) continue;
    const name = pkg.name + key.slice(1);
    const file = entry.browser ?? entry.import ?? entry;
    const find = new RegExp('^' + name.replaceAll('.', '\\.') + '$');
    alias.push({ find, replacement: path(dir + '/' + file) });
    // Shared styles load once. Specialized components load their own styles.
    const module = pkg.name === '@fae-suite/ui' && entry.browser ? entry.import : file;
    readerAliases.push({ find, replacement: path(dir + '/' + module) });
  }
}
readerAliases.push({ find: /^@fae-suite\/ui\/([a-z-]+)$/, replacement: installed('@fae-suite/ui') + '/dist/entries/$1.js' });

const config = { configFile: false, base: siteBase, cacheDir: path('.cache/vite'), logLevel: 'warn' };
// Keep generated names predictable in the published bundles.
const minification = {
  minify: 'terser',
  terserOptions: { mangle: { nth_identifier: { get: index => 'v' + index.toString(36) } } },
};
const outputOptions = { minifyInternalExports: false };
const pdfBuilds = new Map();
function sharedPdf() {
  const entries = new Map();
  return {
    name: 'shared-pdf-export',
    enforce: 'pre',
    async resolveId(id, importer) {
      if (id !== 'jspdf') return;
      const resolved = await this.resolve(id, importer, { skipSelf: true });
      if (!resolved) throw Error('Could not resolve the PDF exporter');
      if (!pdfBuilds.has(resolved.id)) {
        pdfBuilds.set(resolved.id, build({
          ...config, publicDir: false,
          build: { ...minification, write: false, target: 'es2022',
            rollupOptions: { input: { pdf: resolved.id }, output: outputOptions, preserveEntrySignatures: 'strict' } },
        }));
      }
      const { output } = await pdfBuilds.get(resolved.id);
      const entry = output.find(file => file.isEntry && file.exports.includes('jsPDF'));
      if (!entry) throw Error('Missing PDF export entry');
      entries.set(entry.fileName, output);
      return { id: siteBase + entry.fileName, external: 'absolute' };
    },
    generateBundle() {
      for (const files of entries.values()) {
        for (const file of files) this.emitFile({
          type: 'asset', fileName: file.fileName, source: file.type === 'chunk' ? file.code : file.source,
        });
      }
    },
  };
}
const assetFileNames = asset => asset.names.some(name => name.endsWith('.css'))
  ? 'assets/style-[hash][extname]' : 'assets/[name]-[hash][extname]';
const sharedStyles = {
  name: 'shared-ui-styles',
  enforce: 'pre',
  transform(source, id) {
    if (id !== installed('@fae-suite/grid') + '/dist/dom/styles.css') return;
    return source.replace(/^@import ["']@fae-suite\/ui\/(accordion|mode-toggle|temporal-picker|checkbox|combo-box|context-menu|search-input|number-input)\.css["'];/gm, '');
  },
};
const frameworks = ['react', 'react-dom', 'vue', '@angular/core', '@angular/compiler', '@angular/platform-browser', '@angular/common'];
const packageMarks = {
  ui: '@fae-suite/ui/logo.svg',
  grid: '@fae-suite/grid/logo.svg',
  docking: '@fae-suite/docking/logo.svg',
  charts: '@fae-suite/charts-cartesian/logo.svg',
};

function brand(product) {
  if (product === 'core') return path('marks/docs.svg');
  const asset = packageMarks[product];
  if (!asset) return path('marks/' + product + '.svg');
  const entry = alias.find(({ find }) => find.test(asset));
  if (!entry) throw Error('Missing logo export ' + asset);
  return entry.replacement;
}

function previewModules(manuals, examples) {
  const guidePages = new Map();
  for (const [product, { guides }] of manuals) {
    const pages = new Map();
    guidePages.set(product, pages);
    for (const [key, value] of Object.entries(guides)) {
      const page = key.split(':')[0];
      if (!pages.has(page)) pages.set(page, {});
      pages.get(page)[key] = value;
    }
  }
  function loaders(keys, prefix) {
    return '{' + keys.map(key => JSON.stringify(key) + ': () => import(' +
      JSON.stringify('virtual:' + prefix + ':' + key) + ')').join(',') + '}';
  }
  return {
    name: 'product-previews',
    resolveId(id) {
      if (id.startsWith('virtual:suite-guide:')) return '\0' + id.slice(8);
      if (id.startsWith('virtual:suite-reader:')) return '\0' + id.slice(8);
      if (id === 'virtual:component-loaders') return '\0component-loaders';
      if (id.startsWith('virtual:showcase-example-group:')) return '\0showcase-example-group:' + id.slice('virtual:showcase-example-group:'.length);
    },
    transform(source, id) {
      if (!id.startsWith('\0showcase-')) return;
      const prefix = id.endsWith('?source') ? '/' : siteBase;
      const body = source.replaceAll('/photos/', prefix + 'ui/photos/');
      // Keep the original disclosure button sizing after the grid stylesheet loads.
      if (/^\0showcase-example:data-grid:\w+$/.test(id))
        return body + '\nimport "@fae-suite/core/accordion.css";';
      if (!/^\0showcase-example:(link|navigation-menu|preview-trigger):/.test(id)) return body;
      return body.replace(/#([\w-]+)\b/g, (original, slug) =>
        examples.includes(slug) ? prefix + 'ui/' + slug + '/' : original);
    },
    load(id) {
      if (id === '\0component-loaders') return 'export default ' + loaders(examples, 'showcase-example-group');
      if (id.startsWith('\0suite-guide:')) {
        const [, product, page] = id.split(':');
        const { previews } = manuals.get(product);
        return 'import { mount as render } from ' + JSON.stringify(previews['view-source']) +
          ';const sources = ' + JSON.stringify(guidePages.get(product).get(page)) +
          ';export function mount(host, id) { return render(host, id, sources); }';
      }
      if (id.startsWith('\0suite-reader:')) {
        const product = id.slice('\0suite-reader:'.length);
        const { previews, base } = manuals.get(product);
        const entries = Object.entries(previews).map(([key, file]) => {
          const name = JSON.stringify(key) + ': ';
          if (key === 'component') return name + 'id => import("virtual:component-loaders").then(m => m.default[id]())';
          if (key === 'view-source' || key === 'guide-files') return name + 'id => guides[id]()';
          return name + '() => import(' + JSON.stringify(file) + ')' +
            (key === 'theme' ? '.then(m => ({ mount: m.mountThemeWorkbench }))' : '');
        });
        return 'import { startManual } from ' + JSON.stringify(path('src/reader.ts')) +
          ';const guides = ' + loaders([...guidePages.get(product).keys()], 'suite-guide:' + product) +
          ';startManual(' + JSON.stringify(base) + ', {' + entries.join(',') + '});';
      }
      if (id.startsWith('\0showcase-example:icon-button:')) {
        const framework = id.split(':')[2].split('?')[0];
        const entry = framework === 'react' ? 'react.tsx' : framework + '.ts';
        const files = [entry, 'model.ts', 'buttons.css'];
        if (framework === 'element' || framework === 'typescript') files.push('mount.ts');
        const file = name => path('ui/buttons/' + name);
        if (!id.endsWith('?source')) {
          const exports = ['typescript', 'element'].includes(framework) ? '*' : '{ default }';
          return 'export ' + exports + ' from ' + JSON.stringify(file(entry));
        }
        const source = Object.fromEntries(files.map(name => [name, readFileSync(file(name), 'utf8')]));
        return 'export default ' + JSON.stringify({ entry, files: source });
      }
      if (id.startsWith('\0showcase-example-group:')) {
        const name = id.slice('\0showcase-example-group:'.length);
        if (!examples.includes(name)) throw Error('Unknown example ' + name);
        const variants = ['typescript', 'react', 'vue', 'angular', 'element'].map(key => {
          const base = 'virtual:showcase-example:' + name + ':' + key;
          return key + ': { load: () => import("' + base + '"), source: () => import("' + base + '?source").then(m => m.default) }';
        });
        const { api, tip } = catalog.find(item => item.id === name);
        const dynamic = typeof tip === 'function';
        if (dynamic && name !== 'toolbar-dropdown') throw Error('Missing preview tip for ' + name);
        return 'import { mount as render } from ' + JSON.stringify(path('src/component.ts')) +
          ';import rows from ' + JSON.stringify('virtual:showcase-type-table:' + name) + ';' +
          (dynamic ? 'import { toolbarDropdownTip as tip } from ' + JSON.stringify(path('src/toolbarDropdownTip.ts')) + ';'
            : 'const tip = ' + JSON.stringify(tip) + ';') +
          'const item = { rows, tip, api: ' + JSON.stringify(api) + ', fields: ' +
          JSON.stringify(exampleOptions[name]?.fields ?? []) + '};const variants = {' + variants.join(',') +
          '};export function mount(host, id) { return render(host, id, item, variants); }';
      }
    },
  };
}

const playgroundPaths = {
  name: 'docking-base', enforce: 'pre',
  transform(source, file) {
    if (file === dock + '/catalog/preview.ts') return source.replaceAll(/'\/(playground|layouts|components)\.html/g, "'" + siteBase + "docking/$1.html");
    if (file === dock + '/ui.ts' || file === dock + '/main.ts') return source.replaceAll("'./docking/'", "'./'");
  },
};

async function buildStyles(name) {
  const { output: files } = await build({
    ...config, root: here, publicDir: false, resolve: { alias: readerAliases }, plugins: [controlStyles()],
    build: {
      outDir: dist, emptyOutDir: false, target: 'es2022',
      rollupOptions: { input: path('src/' + name + '.css') },
    },
  });
  const css = files.find(file => file.fileName.endsWith('.css'));
  if (!css) throw Error('Missing ' + name + ' styles');
  return '/' + css.fileName;
}

async function buildManuals(products, readerStyles) {
  const manuals = new Map();
  const components = new Set();
  for (const product of products) {
    const manual = await generate(path, product, siteBase);
    manuals.set(product, manual);
    for (const html of manual.pages.values())
      for (const match of html.matchAll(/data-component-id="([\w-]+)"/g)) components.add(match[1]);
  }
  const examples = [...components];
  const angular = angularPreviews(examples, manuals.has('docking'));
  const tables = Object.fromEntries(examples.map(key => [key, componentSettings[key]]));
  const input = Object.fromEntries(products.map(product => ['reader-' + product, 'virtual:suite-reader:' + product]));
  const { output: assets } = await build({
    ...config, root: here, resolve: { alias: readerAliases, dedupe: frameworks }, publicDir: false,
    plugins: [angular, sharedPdf(), sharedStyles, controlStyles(), playgroundPaths, previewModules(manuals, examples), previewExamples(), typeTables(tables, publicTypeNotes)],
    build: {
      ...minification, outDir: dist, emptyOutDir: false, target: 'es2022',
      rollupOptions: { input, output: { ...outputOptions, assetFileNames } },
    },
  });
  const files = new Map(assets.map(file => [file.fileName, file]));
  for (const [product, manual] of manuals) {
    const reader = assets.find(asset => asset.isEntry && asset.name === 'reader-' + product);
    await writeManual(product, manual, readerStyles, reader, files, angular);
  }
}

async function writeManual(product, { pages, search, base }, readerStyles, reader, files, angular) {
  for (const [route, html] of pages) {
    for (const [, href] of html.matchAll(/href="(\/[\w/-]+\/)(?:#[^"]*)?"/g)) {
      if (href.startsWith('/' + product + '/') && !pages.has(href)) throw Error(route + ' links to missing page ' + href);
    }
  }
  const styles = new Set();
  const visited = new Set();
  function collectStyles(chunk) {
    if (visited.has(chunk)) return;
    visited.add(chunk);
    for (const file of chunk.imports) collectStyles(files.get(file));
    for (const css of chunk.viteMetadata.importedCss) styles.add(css);
  }
  collectStyles(reader);
  const preload = [...visited].filter(chunk => chunk !== reader)
    .map(chunk => '<link rel="modulepreload" href="/' + chunk.fileName + '">').join('');
  const links = [readerStyles, ...[...styles].map(file => '/' + file)]
    .map(href => '<link rel="stylesheet" href="' + href + '">').join('');
  for (const [url, html] of pages) {
    output(url.slice(1) + 'index.html', html
      .replace('<link rel="stylesheet" href="' + base + 'assets/reader.css">', links + preload)
      .replace(base + 'assets/reader.js', '/' + reader.fileName));
  }
  if (product === 'ui') {
    const redirects = [
      ['first-control', '/ui/first-component/'],
      ...iconButtonPages.map(id => [id, '/ui/icon-button/']),
      ...componentGuideRedirects.map(([id, guide]) => [id, '/ui/' + guide + '/#' + id]),
    ];
    for (const [id, route] of redirects) {
      output('ui/' + id + '/index.html', '<!doctype html><meta charset="utf-8"><title>Component guide moved</title>' +
        '<meta http-equiv="refresh" content="0;url=' + route + '"><a href="' + route + '">Open the component guide</a>');
    }
  }
  output(product + '/assets/search.json', search);
  copyFileSync(brand(product), dist + '/assets/' + product + '.svg');
  if (product === 'docking') {
    const examples = ['playground', 'layouts', 'components', 'sequencer'];
    const { output: playground } = await build({
      ...config, root: dock, publicDir: false, plugins: [angular, playgroundPaths], resolve: { alias, dedupe: [...frameworks, '@fae-suite/core', '@fae-suite/ui'] },
      build: { ...minification, write: false,
        rollupOptions: { input: examples.map(name => dock + '/' + name + '.html'), output: outputOptions } },
    });
    for (const asset of playground) {
      if (!asset.fileName.endsWith('.html')) {
        output(asset.fileName, asset.type === 'chunk' ? asset.code : asset.source);
        continue;
      }
      const file = product + '/' + asset.fileName;
      const html = asset.source
        .replaceAll('"data:,"', '"/assets/docking.svg"')
        .replace(/<title>([^<]*)<\/title>/, (_, title) =>
          '<title>' + (title.includes('Docking') ? title.replace('Docking', titles.docking) : title + ' · ' + titles.docking) + '</title>')
        .replace('>Docking</span>', '>' + titles.docking + '</span>');
      output(file, html);
    }
  }
  console.log(manualTitles[product], pages.size, 'pages');
}

if (!selected || selected === 'suite') {
  await build({ ...config, root: here, resolve: { alias: readerAliases }, plugins: [sharedPdf(), sharedStyles, controlStyles()],
    build: { ...minification, outDir: dist, emptyOutDir: !selected, target: 'es2022', copyPublicDir: false,
      rollupOptions: { output: {
        ...outputOptions,
        assetFileNames,
        experimentalMinChunkSize: 3500,
        manualChunks(id) {
          if (id === path('src/main.ts')) return 'site';
          if (id === installed('@fae-suite/ui') + '/dist/dom/choiceToggle.js') return 'choiceToggle';
        },
      } } } });
  const styles = await buildStyles('landing');
  const css = readFileSync(dist + styles, 'utf8');
  if (/<\/style/i.test(css)) throw Error('Invalid inline stylesheet');
  const landing = readFileSync(dist + '/index.html', 'utf8');
  const productTemplate = landing.replace('</head>', '<link rel="stylesheet" href="' + styles + '"></head>');
  const topics = await compile(path('src/guide'), {
    base: '/', examples: { filter: 'Filterable component list', shortcuts: 'Keyboard shortcuts',
      workspace: 'Docking targets', properties: 'Editable number input', dates: 'Date range picker', chart: 'Chart navigation' },
  });
  const byId = new Map(topics.map(page => [page.id, page]));
  const guide = ['index', 'keyboard', 'workspace', 'properties', 'dates', 'chart'].map(id => byId.get(id));
  const home = renderLanding(landing, undefined, guide);
  output('index.html', home.replace('</head>', () => '<style>' + css + '</style></head>'));
  for (const product of Object.keys(titles)) {
    copyFileSync(brand(product), dist + '/assets/' + product + '.svg');
    output('products/' + product + '/index.html', renderLanding(productTemplate, product, guide));
  }
}
if (!selected || selected === 'suite' || selected === 'ui')
  cpSync(path('public/photos'), dist + '/ui/photos', { recursive: true });
if (selected !== 'suite') {
  const readerStyles = await buildStyles('reader');
  await buildManuals(selected ? [selected] : Object.keys(manualTitles), readerStyles);
}
