/** Maps guide previews to the source files readers can copy. */

import { codeBlocks, chartFiles, viewFiles } from './src/guideBlocks';
import { readFileSync } from 'node:fs';
import { addFrameworkFiles } from './guideFiles';
import { dockGuide } from './docking/catalog/guideSource';
import { guideRecipes } from './src/guideRecipes';

export function guideSources(product: string, path: (file: string) => string) {
  const read = (file: string) => readFileSync(path(file), 'utf8').replaceAll('\r\n', '\n');
  const guides: Record<string, { files: Record<string, string>; markup?: string }> = {};
  const dir = product === 'docking' ? 'docking/catalog' : product;
  const block = codeBlocks(id => read(dir + '/docs/' + id + '.md'));

  function view(id: string, helper?: string, method?: string) {
    const files = viewFiles(block, id, helper, method);
    guides[id] = { files };
    return files;
  }

  if (product === 'grid') {
    view('columns', 'assets', 'mountAssets');
    view('layout', 'table', 'mountTable')['collections.ts'] = block('index', 'ts', 'export const settings');
    view('data', 'records', 'mountRecords');
  }
  if (product === 'docking') {
    view('workspace', 'workspace', 'mountWorkspace');
    for (const id of ['tabs', 'customization', 'workspace-api', 'panel-api', 'persistence', 'panels', 'splitter']) {
      const snippet = id === 'panel-api' ? block(id, 'ts', 'const Summary') :
        id === 'persistence' || id === 'panels' ? block(id, 'ts', '', 'TypeScript') : '';
      guides[id] = { files: { 'view.ts': dockGuide(id, snippet) } };
    }
    guides.splitter.files['splitter-options.ts'] = block('splitter', 'ts', 'function options');
    guides.splitter.files['columns.css'] = block('splitter', 'css');
  }
  if (product === 'ui') {
    const recipe = (id: string, lang: string) => guideRecipes[id].find(entry => entry.codeLanguage === lang)!.code!;
    guides.composition = { files: { 'view.ts': recipe('composition', 'typescript') +
      '\n\nexport { mountReviewTabs as mount };\n' } };
    const ssr = 'server-side-rendering';
    guides[ssr] = { markup: recipe(ssr, 'html') + '\n', files: { 'view.ts': recipe(ssr, 'typescript') +
      '\n\nexport function mount(_host: HTMLElement) {\n  return enhanceDocumentSearch(document.body);\n}\n' } };
    guides.styling = { files: {
      'view.ts': read('src/themeWorkbench.ts') + '\nexport { mountThemeWorkbench as mount };\n',
      'themeWorkbench.css': read('src/themeWorkbench.css'),
      'view-helpers.ts': read('src/view.ts').split('export function button')[0],
    } };
    guides.styling.files['view.ts'] = guides.styling.files['view.ts'].replace("from './view'", "from './view-helpers'");
  }
  if (product === 'charts') guides.index = { files: chartFiles(block) };
  if (product === 'docs') {
    guides.examples = { files: { 'view.ts': block('examples', 'ts', 'function mount(host: HTMLElement) {\n  const field') } };
    guides.catalog = { files: { 'view.ts': block('catalog', 'ts') } };
    guides.theming = { files: { 'view.ts': read('docs/examples/width.ts').replace(
      "host.closest('main')!.style", "host.style").replace("  const row =", `  host.style.maxWidth = 'var(--docs-article-width)';
  const row =`),
      'example.css': '.docs-width-slider { flex: 1; }\n.docs-example-actions { display: flex; align-items: center; gap: 1rem; }\n',
    } };
    guides.theming.files['view.ts'] = "import './example.css';\n" + guides.theming.files['view.ts'];
  }
  addFrameworkFiles(product, guides, block);
  if (product === 'core') {
    const shared = read('core/page-size.ts');
    for (const guide of Object.values(guides)) guide.files['page-size.ts'] = shared;
  }
  return guides;
}
