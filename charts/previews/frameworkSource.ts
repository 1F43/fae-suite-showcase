/** Shows how to configure framework source with position. */

import { viewGroups } from '../../src/source/views';

const hostStyles = `.chart-host {
  position: relative;
  min-width: 0;
  height: var(--chart-preview-height, 24rem);
  border-radius: var(--chart-surface-radius);
}

`;

export function frameworkSource(source: string, extraStyles: string, files: Record<string, string>) {
  const start = source.indexOf('\n\n');
  const imports = source.slice(0, start);
  const [example, cleanup] = source.slice(start + 2).split('\n\n// On unmount\n');
  const indent = (text: string, padding: string) => text.split('\n').map((line) => line ? padding + line : '').join('\n');
  const chart = `${imports}\nimport './chart.css';\n\nexport function mountChart(host: HTMLElement) {\n  host.classList.add('chart-host');\n\n${indent(example.trim(), '  ')}\n\n  return () => {\n${indent(cleanup, '    ')}\n  };\n}\n`;
  const shared = [
    { name: 'chart.ts', code: chart },
    ...Object.entries(files).map(([name, code]) => ({ name, code: code.trim() + '\n' })),
    { name: 'chart.css', code: hostStyles + extraStyles },
  ];
  return viewGroups(shared, 'chart', 'mountChart');
}
