/** Emits copyable TypeScript for mounting one browser component with optional preview output. */

export function nativeSingleSource({ factory, previewClass, label, output, outputStyle, openLabel, controlledOpen, trigger, wide }, model, styleFiles, styleImport, configurable) {
  const code = `import { ${factory} } from '@fae-suite/ui';
import { createModel${configurable ? ', type ExampleOptionState' : ''} } from './model';
${styleImport}

export function mountExample(host: HTMLElement${configurable ? ', exampleOptions?: ExampleOptionState' : ''}) {
  const doc = host.ownerDocument;
  const surface = doc.createElement('div');
  surface.className = 'example-surface';
  const preview = doc.createElement('div');
  preview.className = ${JSON.stringify(previewClass ?? (wide ? 'form-card' : 'compact-preview'))};
  host.append(surface);
  surface.append(preview);
${label ? `  const field = doc.createElement('div');
  field.className = 'field';
  const caption = doc.createElement('span');
  caption.className = 'field-label';
  caption.textContent = ${JSON.stringify(label)};
  const slot = doc.createElement('div');
  slot.className = 'field-control';
  field.append(caption, slot);
  preview.append(field);\n` : '  const slot = preview;\n'}${openLabel || trigger ? `  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'ui-standard-button';
  button.textContent = ${JSON.stringify(openLabel ?? trigger)};
  preview.append(button);\n` : ''}${output ? `  const output = doc.createElement('output');
  output.className = 'value';\n` : ''}  let component: ReturnType<typeof ${factory}> | undefined;
  const read = createModel(refresh${trigger ? ', () => button' : ''}${configurable ? ', exampleOptions' : ''});
  function refresh() {
    const view = read();
${openLabel && !controlledOpen ? `    if (!view.open) {
      component?.dispose();
      component = undefined;
    } else if (component) component.update(view.settings);
    else component = ${factory}(slot, view.settings);\n` : `    if (component) component.update(view.settings);
    else component = ${factory}(slot, view.settings);\n`}${output ? `    output.textContent = view.result;\n${outputStyle ? '    Object.assign(output.style, view.outputStyle);\n' : ''}` : ''}  }
${openLabel ? '  button.onclick = () => read().show();\n' : ''}  refresh();
${output ? '  preview.append(output);\n' : ''}  ${configurable ? 'const stopOptions = exampleOptions?.subscribe(refresh);\n  ' : ''}return () => { ${configurable ? 'stopOptions?.(); ' : ''}component?.dispose(); surface.remove(); };
}
`;
  return { entry: 'index.ts', files: { 'index.ts': code, 'model.ts': model, ...styleFiles } };
}
export function nativeListSource({ factory, list, className, groupLabel, additionalList }, model, styleFiles, styleImport, configurable) {
  const collections = [{ factory, list }, ...(additionalList ? [additionalList] : [])];
  const factories = collections.map(item => item.factory).join(', ');
  const controls = collections.map(item =>
    `  const ${item.list} = initial.${item.list}.map(settings => ${item.factory}(${additionalList ? 'sample(settings.ariaLabel)' : 'list'}, settings));`);
  const updates = collections.map(({ list }) => `    next.${list}.forEach((settings, i) => ${list}[i].update(settings));`);
  const code = `import { ${factories} } from '@fae-suite/ui';
import { createModel${configurable ? ', type ExampleOptionState' : ''} } from './model';
${styleImport}

export function mountExample(host: HTMLElement${configurable ? ', exampleOptions?: ExampleOptionState' : ''}) {
  const doc = host.ownerDocument;
  const surface = doc.createElement('div');
  surface.className = 'example-surface';
  const list = doc.createElement('div');
  list.className = ${JSON.stringify(className)};${groupLabel ? `\n  list.setAttribute('role', 'group');\n  list.setAttribute('aria-label', ${JSON.stringify(groupLabel)});` : ''}
  surface.append(list);
  host.append(surface);
${additionalList ? `
  function sample(title = '') {
    const section = doc.createElement('section');
    const heading = doc.createElement('h2');
    heading.textContent = title;
    section.append(heading);
    list.append(section);
    return section;
  }
` : ''}
  const read = createModel(refresh${configurable ? ', exampleOptions' : ''});
  const initial = read();
${controls.join('\n')}
  function refresh() {
    const next = read();
${updates.join('\n')}
  }
  ${configurable ? 'const stopOptions = exampleOptions?.subscribe(refresh);' : ''}
  return () => {
    ${configurable ? 'stopOptions?.();' : ''}
    ${collections.map(({ list }) => list + '.forEach(component => component.dispose());').join('\n    ')}
    surface.remove();
  };
}
`;
  return { entry: 'index.ts', files: { 'index.ts': code, 'model.ts': model, ...styleFiles } };
}
