/** Builds standalone declarative examples from component setup and preview source. */

import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { markup, elementTag } from './markup.mjs';
import { propMaps, inlineProps, projection, extra } from './react-props.mjs';
import { inputs } from './examples/inputs.mjs';
import { media } from './examples/media.mjs';
import { toolbar } from './examples/toolbar.mjs';
import { workspace } from './examples/workspace.mjs';
import { overlays } from './examples/overlays.mjs';
import { grids } from './examples/grid.mjs';
import { additions } from './examples/additions.mjs';
import { nativeListSource, nativeSingleSource } from './native-single.mjs';
import { buttonControls } from './examples/button-controls.mjs';
import { inputControls } from './examples/input-controls.mjs';
import { overlayControls } from './examples/overlay-controls.mjs';
import { composition } from './examples/composition.mjs';
import { collectionControls } from './examples/collection-controls.mjs';
import { exampleOptions, liveOptionType, optionDeclarations } from './options.mjs';

const examples = { ...toolbar, ...inputs, ...workspace, ...overlays, ...grids, ...additions, ...buttonControls, ...inputControls, ...overlayControls, ...composition, ...collectionControls, ...media };
export const exampleIds = Object.keys(examples);
export const usesNativeModel = id => Boolean(examples[id]?.native);
const webRuntime = readFileSync(new URL('web-runtime.txt', import.meta.url), 'utf8').replaceAll('\r\n', '\n').trim();
const indent = (source, count) => source.split('\n').map(line => line ? ' '.repeat(count) + line : '').join('\n');

function applyOptions(setup, spec, live) {
  const props = live ? '{ ...exampleProps, ...exampleOptions?.read() }' : 'exampleProps';
  if (spec.modelReadsOptions) return 'const readProps = () => ' + (live ? '(' + props + ')' : props) + ';\n' + setup;
  const root = ts.createSourceFile('example.ts', setup, ts.ScriptTarget.Latest, true);
  const last = root.statements.at(-1);
  if (!last || !ts.isReturnStatement(last) || !last.expression) throw new Error('Example must return a reader');
  const optional = spec.fields.find(field => field.choices?.includes('') || field.choices?.includes(null))?.key;
  const slot = 'view.' + spec.slot;
  const overrides = optional || live ? 'props' : 'exampleProps';
  const configured = spec.list === 'settings'
    ? `${slot}.map(item => ({ ...item, settings: { ...item.settings, ...${overrides} } }))`
    : spec.list ? `${slot}.map(item => ({ ...item, ...${overrides} }))` : `{ ...${slot}, ...${overrides} }`;
  return setup.slice(0, last.getStart(root)) + `const readExample = ${last.expression.getText(root)};
return ${spec.disposable ? 'Object.assign(' : ''}() => {
  const view = readExample();${optional ? `
  const { ${optional}, ...rest } = ${props};
  const props = ${optional} ? { ...rest, ${optional} } : rest;` : live ? '\n  const props = ' + props + ';' : ''}
  return { ...view, ${spec.slot}: ${configured} };
}${spec.disposable ? ', { dispose: readExample.dispose })' : ''};`;
}

const createFinder = `function createFinder(host: HTMLElement) {
  const parts = new Map<string, HTMLElement>();
  return (name: string) => {
    const current = parts.get(name);
    if (current) return current;
    const node = host.querySelector<HTMLElement>('[data-part="' + name + '"]');
    if (node) parts.set(name, node);
    return node ?? undefined;
  };
}`;

export function declarativeSource(id, framework, styles, live) {
  const demo = examples[id];
  if (!demo) throw new Error('Missing declarative example ' + id);
  const react = framework === 'react', vue = framework === 'vue', angular = framework === 'angular';
  const usesNodes = /(?<![.\w$])find\s*\(/.test(demo.setup);
  const spec = exampleOptions[id];
  const configurable = Boolean(live && spec);
  const disposable = !!spec?.disposable;
  const readOptions = configurable ? ', exampleOptions' : '';
  const readArgs = (finder = '') => (usesNodes ? ', ' + finder : '') + readOptions;
  const reactHelpers = new Set(), propsHelpers = new Map();
  const aliases = { ApplicationTabControl: 'createApplicationTabs', ContextMenu: 'openContextMenu' };
  const { template: original, components, bindings } = markup(demo.nodes, framework, (name, value, children) => {
    if (inlineProps[name] && (name !== 'SearchInput' || id === 'search')) {
      return { attrs: inlineProps[name](value), children };
    }
    if (name === 'DataGrid') return { attrs: 'settings={' + value + '}' };
    if (!propMaps[name]) return { attrs: '{...' + value + '}', children };
    const propName = { ApplicationTabControl: 'addTrigger', DialogHeader: 'actions', HoverCard: 'trigger' }[name] ?? 'children';
    const data = name === 'Dialog' && children
      ? '{ title: nodeContent(settings.title), onClose: settings.onClose ?? (() => {}), children: undefined }'
      : propMaps[name];
    if (data.includes('nodeContent') || (name !== 'Dialog' && extra[name])) reactHelpers.add(projection);
    if (extra[name] && (name !== 'Dialog' || !children)) reactHelpers.add(extra[name]);
    const pkg = name === 'PropertyGrid' ? '@fae-suite/grid' : '@fae-suite/ui';
    const settings = "Parameters<typeof import('" + pkg + "')." + (aliases[name] ?? 'create' + name) + '>[1]';
    const helper = 'propsFor' + name;
    propsHelpers.set(helper, 'function ' + helper + '(settings: ' + settings + '): ComponentProps<typeof ' + name + '> {\n  return ' + data + ';\n}');
    const attrs = '{...' + helper + '(' + value + ')}';
    if (propName === 'children') return { attrs, children };
    return { attrs: attrs + (children ? ' ' + propName + '={(\n' + children + '\n)}' : '') };
  });
  const splitter = components.filter(name => name === 'Splitter');
  const grid = components.filter(name => name === 'DataGrid' || name === 'PropertyGrid');
  const controls = components.filter(name => !grid.includes(name) && !splitter.includes(name));
  const web = framework === 'element';
  const importControls = (names, pkg) => names.length ? 'import { ' + names.map(name => web ? 'define' + name : name).join(', ') + " } from '" + pkg + '/' + framework + "';" : '';
  const imports = [importControls(controls, '@fae-suite/ui'),
    importControls(grid, '@fae-suite/grid'), importControls(splitter, '@fae-suite/ui/splitter')].filter(Boolean).join('\n');
  const styleFiles = styles({ splitter: splitter.length > 0, grid: grid.length > 0 });
  const styleFile = live ? 'styles.css' : 'example.css' in styleFiles ? 'example.css' : '';
  const styleImport = styleFile ? "import './" + styleFile + "';" : '';
  const setup = spec ? applyOptions(demo.setup, spec, configurable) : demo.setup;
  const needsSnapshot = vue || angular || (react && grid.length > 0);
  const model = [demo.imports, demo.shared, optionDeclarations(spec, live), configurable && liveOptionType,
    'export function createModel(refresh: () => void' + (usesNodes ? ', find: (name: string) => HTMLElement | undefined' : '') +
    (configurable ? ', exampleOptions?: ExampleOptionState' : '') + ') {\n' + indent(setup, 2) + '\n}',
    needsSnapshot && `export function snapshot<T extends object>(read: () => T): T {
  return Object.fromEntries(Object.entries(read()).map(([key, value]) =>
    [key, value && Object.getPrototypeOf(value) === Object.prototype ? { ...value } : value],
  )) as T;
}`, usesNodes ? createFinder.replace('function', 'export function') : ''].filter(Boolean).join('\n\n');

  const modelImport = "import { createModel" + (needsSnapshot ? ', snapshot' : '') + (usesNodes ? ', createFinder' : '') +
    (configurable ? ', type ExampleOptionState' : '') + " } from './model';";
  if (framework === 'typescript') {
    const source = demo.native.list ? nativeListSource : nativeSingleSource;
    return source(demo.native, model, styleFiles, styleImport, configurable);
  }
  const bundle = (entry, source, extra = {}) => ({
    entry,
    files: { [entry]: source.trim() + '\n', ...extra, ...styleFiles },
  });
  if (react) {
    const helpers = propsHelpers.size ? { 'adapter-props.ts': [
      imports.split('\n').map(line => line.replace('import {', 'import type {')).join('\n'),
      "import { " + (reactHelpers.size ? 'createElement, useLayoutEffect, useRef, ' : '') + "type ComponentProps } from 'react';",
      ...[...propsHelpers.values()].map(code => 'export ' + code), ...reactHelpers,
    ].join('\n\n') } : {};
    return bundle('index.tsx', [
      imports, styleImport, modelImport,
      propsHelpers.size && "import { " + [...propsHelpers.keys()].join(', ') + " } from './adapter-props';",
      "import { useReducer, useState" + (usesNodes ? ', useLayoutEffect, useRef' : configurable || disposable ? ', useLayoutEffect' : '') + " } from 'react';\n",
      `export default function Example(${configurable ? '{ exampleOptions }: { exampleOptions?: ExampleOptionState }' : ''}) {
  const [, refresh] = useReducer(value => value + 1, 0);${usesNodes ? `
  const host = useRef<HTMLDivElement>(null);
  const [read] = useState(() => createModel(refresh${readArgs('name => locate(name)')}));
  const finder = useRef<ReturnType<typeof createFinder> | undefined>(undefined);
  function locate(name: string) {
    if (!host.current) return;
    finder.current ??= createFinder(host.current);
    return finder.current(name);
  }
  useLayoutEffect(refresh, []);` :
    '\n  const [read] = useState(() => createModel(refresh' + readOptions + '));'}${configurable ? '\n  useLayoutEffect(() => exampleOptions?.subscribe(refresh), [exampleOptions]);' : ''}${disposable ? '\n  useLayoutEffect(() => read.dispose, [read]);' : ''}
  const v = ${needsSnapshot ? 'snapshot(read)' : 'read()'};
  return (
${indent(usesNodes ? original.replace('className="example-surface"', 'className="example-surface" ref={host}') : original, 4)}
  );
}`].filter(Boolean).join('\n'), { 'model.ts': model, ...helpers });
  }
  if (vue) {
    return bundle('Example.vue', `<template>
${indent(usesNodes ? original.replace('class="example-surface"', 'class="example-surface" ref="host"') : original, 2)}
</template>

<script setup lang="ts">
${imports}
${styleImport}
${modelImport}
import { computed, ref${usesNodes ? ', onMounted' : ''}${configurable || disposable ? ', onScopeDispose' : ''} } from 'vue';

${configurable ? "const { exampleOptions } = defineProps<{ exampleOptions?: ExampleOptionState }>();" : ''}
const revision = ref(0);
const refresh = () => { revision.value++; };${usesNodes ? `
const host = ref<HTMLElement>();
let finder: ReturnType<typeof createFinder> | undefined;
const read = createModel(refresh, name => {
  if (!host.value) return;
  finder ??= createFinder(host.value);
  return finder(name);
}${readOptions});
onMounted(refresh);` : '\nconst read = createModel(refresh' + readOptions + ');'}
${configurable ? 'const stopOptions = exampleOptions?.subscribe(refresh);\nonScopeDispose(() => stopOptions?.());' : ''}
${disposable ? 'onScopeDispose(read.dispose);' : ''}
const v = computed(() => { revision.value; return snapshot(read); });
</script>
`, { 'model.ts': model });
  }
  if (angular) {
    return bundle('example.component.ts', `${imports}
${modelImport}
import { Component, ViewEncapsulation, signal, computed${usesNodes ? ', ElementRef, inject, afterNextRender' : ''}${configurable ? ', Input' : ''} } from '@angular/core';

@Component({
  selector: 'ui-example-page',
  standalone: true,
  imports: [${components.join(', ')}],
  encapsulation: ViewEncapsulation.None,
${styleFile ? "  styleUrl: './" + styleFile + "'," : ''}
  template: \`
    @let v = view();
${indent(original, 4)}
  \`,
})
export default class Example {
${configurable ? `  private options?: ExampleOptionState;
  private stopOptions?: () => void;
  @Input() set exampleOptions(options: ExampleOptionState) {
    this.stopOptions?.();
    this.options = options;
    this.stopOptions = options.subscribe(() => this.revision.update(value => value + 1));
    this.revision.update(value => value + 1);
  }
  ngOnDestroy() { this.stopOptions?.(); ${disposable ? 'this.read.dispose();' : ''} }` : disposable ? '  ngOnDestroy() { this.read.dispose(); }' : ''}
  private readonly revision = signal(0);${usesNodes ? `
  private readonly find = createFinder(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
  constructor() { afterNextRender(() => this.revision.update(value => value + 1)); }` : ''}
  private readonly read = createModel(() => this.revision.update(value => value + 1)${usesNodes ? ', this.find' : ''}${configurable ? ', { read: () => this.options?.read() ?? {}, subscribe: () => () => {} }' : ''});
  readonly view = computed(() => { this.revision(); return snapshot(this.read); });
}
`, { 'model.ts': model });
  }
  const declarations = components.map(name => 'define' + name + '(' + JSON.stringify(elementTag(name)) + ');').join('\n');
  const runtime = webRuntime.replace("const find = createFinder(host);", usesNodes ? "const find = createFinder(host);" : "const find = undefined;")
    .replace('function connectExample(host: HTMLElement)', `export function connectExample(host: HTMLElement, createModel, bind${configurable ? ', exampleOptions' : ''})`)
    .replace('  }, find);', '  }' + (usesNodes ? ', find' : '') + readOptions + ');')
    .replace(/  paint\(\);\n  paint\(\);/, match => match + (disposable
      ? (configurable ? '\n  const stopOptions = exampleOptions?.subscribe(paint);\n  return () => { stopOptions?.(); read.dispose(); };' : '\n  return read.dispose;')
      : configurable ? '\n  return exampleOptions?.subscribe(paint);' : ''))
    .replace('  type Binding = (view: ReturnType<typeof read>, scope: Scope, event?: Event) => unknown;\n  const bind: Record<string, Binding> = WEB_BINDINGS;\n', '');
  const bindingsText = '{\n' + indent([...bindings].map(([key, fn]) => JSON.stringify(key) + ': ' + fn).join(',\n'), 2) + '\n}';
  const js = source => ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;
  const script = [imports, declarations, "import { createModel } from './model.js';",
    "import { connectExample } from './dom-bindings.js';", 'const bindings = ' + bindingsText + ';',
    "connectExample(document.querySelector('.example-surface'), createModel, bindings);"].join('\n\n');
  const source = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
${styleFile ? '  <link rel="stylesheet" href="./' + styleFile + '">' : ''}
</head>
<body>
${original}
<script type="module" src="./index.js"></script>
</body>
</html>
`;
  return bundle('index.html', source, {
    'index.js': js(script),
    'model.js': js(model),
    'dom-bindings.js': js((usesNodes ? "import { createFinder } from './model.js';\n" : '') + runtime),
  });
}
