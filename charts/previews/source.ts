/** Shows source configured with digits, source, and factory. */

class Expression {
  constructor(readonly code: string) {}
}
export const expression = (code: string) => new Expression(code);

const formatters = new WeakMap<Function, string>();
export function fixedDigits(digits: number) {
  const format = (value: number) => value.toFixed(digits);
  formatters.set(format, 'value => value.toFixed(' + digits + ')');
  return format;
}

export function literal(value: unknown, depth = 0): string {
  if (typeof value === 'function') return formatters.get(value) ?? 'undefined';
  if (value instanceof Expression) return value.code;
  if (!value || typeof value !== 'object') return JSON.stringify(value) ?? 'undefined';
  const array = Array.isArray(value);
  const parts = array ? value.map(item => literal(item, depth + 1)) :
    Object.entries(value).filter(([, item]) => item !== undefined && (typeof item !== 'function' || formatters.has(item)))
      .map(([key, item]) => item instanceof Expression && key === item.code ? key : (/^[$\w]+$/.test(key) ? key : JSON.stringify(key)) + ': ' + literal(item, depth + 1));
  const [start, end] = array ? ['[', ']'] : ['{', '}'];
  const line = parts.join(', ');
  if (!line) return start + end;
  if (line.length < 85 && !line.includes('\n')) return array ? '[' + line + ']' : '{ ' + line + ' }';
  const pad = '  '.repeat(depth);
  return start + '\n' + pad + '  ' + parts.join(',\n' + pad + '  ') + ',\n' + pad + end;
}

export function canvasSource(source: string, options: object, camera?: object) {
  return source.replace('CHART_OPTIONS', () => literal({ ...options, ...(camera && { camera }) }));
}

export function liveCanvasSource(source: string, factory: string, interval: number) {
  const [imports, example] = source.split('\n\n');
  const body = example.replace('const chart = ' + factory + '(host, ', 'return ').replace(/\);$/, ';');
  return imports.replace('{ samples }', '{ samplesAt }') + `

function optionsAt(seconds: number): Parameters<typeof ${factory}>[1] {
  const samples = samplesAt(seconds);
${body.split('\n').map(line => '  ' + line).join('\n')}
}

const chart = ${factory}(host, optionsAt(0));
const start = performance.now();
const timer = setInterval(() => chart.setOptions(optionsAt((performance.now() - start) / 1000)), ${interval});

// On unmount
clearInterval(timer);
chart.dispose();`;
}
