/** Provides code blocks, view files, and chart files for guide blocks. */

export function codeBlocks(read: (id: string) => string) {
  return (id: string, language: string, contains = '', tab = '') => {
    const article = read(id).replaceAll('\r\n', '\n');
    const matches = [...article.matchAll(/^\x60{3}([\w-]+)(?: tab="([^"]+)")?\n([\s\S]*?)^\x60{3}$/gm)]
      .filter(match => match[1] === language && (match[2] ?? '') === tab && match[3].includes(contains));
    if (matches.length !== 1) throw Error('Expected one ' + language + ' block for ' + id + ' ' + contains);
    return matches[0][3];
  };
}

type ReadBlock = ReturnType<typeof codeBlocks>;
export function viewFiles(block: ReadBlock, id: string, helper?: string, method?: string) {
  const files: Record<string, string> = { 'view.ts': block(id, 'ts', 'export function mount(') };
  if (helper && method) files[helper + '.ts'] = block(id, 'ts', 'export function ' + method);
  if (['scrolling', 'motion', 'workspace'].includes(id)) {
    files['view.css'] = block(id, 'css', id === 'motion' ? '.record[' : '');
    files['view.ts'] = "import './view.css';\n" + files['view.ts'];
  }
  return files;
}

export function chartFiles(block: ReadBlock) {
  const chart = block('index', 'ts', 'function mountChart');
  return {
    'view.ts': `import { mountChart } from './chart';

export function mount(host: HTMLElement) {
  const plot = document.createElement('div');
  plot.style.cssText = 'position: relative; height: 24rem';
  const range = document.createElement('div');
  host.append(plot, range);
  const dispose = mountChart(plot, range);
  return () => { dispose(); plot.remove(); range.remove(); };
}
`,
    'chart.ts': "import { mountTools } from './tools';\n" + chart
      .replace('mountChart(host: HTMLElement)', 'mountChart(host: HTMLElement, range: HTMLElement)')
      .replace('return () => chart.dispose();', 'const stop = mountTools(range, chart.tools);\n  return () => { stop(); chart.dispose(); };'),
    'tools.ts': block('index', 'ts', 'function mountTools'),
  };
}
