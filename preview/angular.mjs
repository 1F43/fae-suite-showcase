import { NgtscProgram, formatDiagnostics } from '@angular/compiler-cli';
import linker from '@angular/compiler-cli/linker/babel';
import { transformSync } from '@babel/core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { exampleSource } from './entry.mjs';

const path = file => resolve(import.meta.dirname, '..', file).replaceAll('\\', '/');

function compile(entries) {
  const options = {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler, experimentalDecorators: true,
    skipLibCheck: true, types: [], compilationMode: 'full', enableI18nLegacyMessageIdFormat: false,
  };
  const host = ts.createCompilerHost(options);
  const modules = new Map();
  host.writeFile = (_, code, bom, onError, sources) => {
    const key = entries.get(sources[0].fileName);
    if (key) modules.set(key, code);
  };
  const program = new NgtscProgram([...entries.keys()], options, host);
  const errors = [
    ...program.getTsOptionDiagnostics(), ...program.getTsSyntacticDiagnostics(),
    ...program.getNgOptionDiagnostics(), ...program.getNgStructuralDiagnostics(),
    ...program.getNgSemanticDiagnostics(),
  ].filter(d => d.category === ts.DiagnosticCategory.Error);
  if (errors.length) throw Error(formatDiagnostics(errors));
  const result = program.emit();
  if (result.emitSkipped || modules.size !== entries.size)
    throw Error('Could not compile Angular previews. ' + formatDiagnostics(result.diagnostics));
  return modules;
}

export function angularPreviews(examples, docking) {
  const entries = new Map();
  for (const name of examples) {
    if (name === 'icon-button') {
      const file = path('ui/buttons/angular.ts');
      entries.set(file, file);
      continue;
    }
    const { entry, files } = exampleSource(name, 'angular', true);
    const folder = path('.cache/angular/' + name);
    mkdirSync(folder, { recursive: true });
    for (const [file, source] of Object.entries(files)) {
      if (file.endsWith('.ts')) writeFileSync(folder + '/' + file, source.replace("  styleUrl: './styles.css',\n", ''));
    }
    entries.set(folder + '/' + entry, '\0showcase-example:' + name + ':angular');
  }
  const playground = path('docking/components/angular.ts');
  if (docking) entries.set(playground, playground);
  const modules = entries.size ? compile(entries) : new Map();
  return {
    name: 'angular-previews',
    enforce: 'pre',
    config: () => ({ define: { ngDevMode: 'false', ngJitMode: 'false', ngI18nClosureMode: 'false' } }),
    load(id) {
      const code = modules.get(id);
      if (!code) return;
      // The standalone development playground still uses runtime compilation.
      if (id === playground) return code.replace(/^import ['"]@angular\/compiler['"];$/m, '');
      return id.startsWith('\0') ? 'import "./styles.css";\n' + code : code;
    },
    transform(code, id) {
      if (!/\.[cm]?js$/.test(id) || !code.includes('ɵɵngDeclare')) return;
      return transformSync(code, { filename: id, configFile: false, babelrc: false, plugins: [linker] }).code;
    },
    generateBundle() {
      for (const id of this.getModuleIds()) {
        if (id.includes('/@angular/compiler/')) this.error('Angular compiler included in browser output');
      }
    },
  };
}
