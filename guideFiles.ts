/** Collects framework source files that readers can copy from the package guides. */

type ReadBlock = (id: string, language: string, contains?: string, tab?: string) => string;
type Guides = Record<string, { files: Record<string, string>; markup?: string }>;

export function addFrameworkFiles(product: string, guides: Guides, block: ReadBlock) {
  function add(id: string, host: string, shared?: string, marker = '') {
    const page = product === 'ui' && id === 'index' ? 'first-component' : id;
    const docs = product === 'docs';
    const workspace = product === 'docking' && id === 'getting-started';
    const source = (label: string, language = 'ts') => block(id, language, '', label);
    const sharedFiles: Record<string, string> = {};
    if (shared) sharedFiles[shared + '.ts'] = block(id, 'ts', marker);
    for (const [framework, label] of Object.entries({
      typescript: 'TypeScript', react: 'React', vue: 'Vue', angular: 'Angular', element: 'Web Components',
    })) {
      const files: Record<string, string> = {};
      const language = docs ? 'ts' : framework === 'react' ? 'tsx' : framework === 'vue' ? 'vue'
        : workspace && framework === 'element' ? 'html' : 'ts';
      const code = source(label, language);
      const script = framework === 'react' && !docs ? 'main.tsx' : 'main.ts';
      let markup = '<div id="app"></div>';
      const match = (pattern: RegExp) => {
        const name = code.match(pattern)?.[1];
        if (!name) throw Error('Missing ' + pattern + ' in ' + product + '/' + page + ' ' + label);
        return name;
      };
      if (docs) {
        files['filter.ts'] = code;
        files[script] = `import { mount } from './filter';

export const dispose = mount(document.querySelector<HTMLElement>('#app')!);
`;
      } else if (framework === 'react') {
        const component = match(/export function (\w+)/);
        files['View.tsx'] = code;
        files[script] = `import { createRoot } from 'react-dom/client';
import { ${component} } from './View';

const root = createRoot(document.getElementById('app')!);
root.render(<${component} />);
`;
      } else if (framework === 'vue') {
        files['View.vue'] = code;
        files[script] = "import { createApp } from 'vue';\nimport View from './View.vue';\n\ncreateApp(View).mount('#app');\n";
      } else if (framework === 'angular') {
        const component = match(/export class (\w+)/);
        const tag = match(/selector: '([^']+)'/);
        markup = `<${tag}></${tag}>`;
        files['view.component.ts'] = code;
        files[script] = `import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { ${component} } from './view.component';

bootstrapApplication(${component}, { providers: [provideZonelessChangeDetection()] })
  .catch(console.error);
`;
      } else if (language === 'html') {
        files['main.js'] = match(/<script type="module">([\s\S]*?)<\/script>/).replace(/^  /gm, '').trim() + '\n';
        files['index.html'] = code.split('<script')[0] + '<script type="module" src="./main.js"></script>\n';
      } else {
        files[script] = code;
        const tag = code.match(/customElements.define\('([^']+)'/)?.[1];
        markup = tag ? `<${tag}></${tag}>` : host === 'price' ? '<output id="price"></output>' : `<div id="${host}"></div>`;
      }
      Object.assign(files, sharedFiles);
      if (!files['index.html']) {
        const height = product === 'grid' ? '22rem' : ['charts', 'docking'].includes(product) ? '24rem' : '';
        const styles = height ? `<style>body > :first-child { display: block; position: relative; height: ${height}; }</style>\n` : '';
        const tag = framework === 'angular' ? '' : `<script type="module" src="./${script}"></script>\n`;
        files['index.html'] = `<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>Example</title>\n${styles}</head>\n<body>\n${markup}\n${tag}</body>\n</html>\n`;
      }
      guides[page + ':' + framework] = { files };
    }
  }
  switch (product) {
    case 'core': add('index', 'app'); break;
    case 'ui':
      add('index', 'search', 'filter');
      add('getting-started', 'app');
      add('frameworks', 'city', 'cities');
      break;
    case 'grid':
      add('index', 'records', 'collections');
      add('schema', 'inspector', 'inspector');
      break;
    case 'charts': add('index', 'plot', 'chart', 'function mountChart'); break;
    case 'docs': add('frameworks', 'app'); break;
    case 'docking':
      add('getting-started', 'workspace');
      add('paneview', 'layout');
      add('splitview', 'layout');
      add('gridview', 'layout', 'editor-layout');
      break;
  }
}
