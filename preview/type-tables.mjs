/** Shows how to configure type tables with module, strict, and skip lib check. */

import ts from 'typescript';
import { fileURLToPath } from 'node:url';

const moduleId = 'virtual:showcase-type-table:';
const sources = {
  'type-table': ['@fae-suite/ui', 'TypeTableSettings'],
  'toolbar-dropdown': ['@fae-suite/ui', 'ToolbarDropdownSettings'],
  'theme-switch': ['@fae-suite/ui', 'ThemeSwitchSettings'],
};
function publicProperties(packageName, typeName, watch) {
  const declaration = fileURLToPath(new URL('index.d.ts', import.meta.resolve(packageName)));
  const program = ts.createProgram([declaration], {
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.NodeNext,
    strict: true,
    skipLibCheck: true,
    types: [],
  });
  const checker = program.getTypeChecker();
  const entry = program.getSourceFile(declaration);
  const module = entry && checker.getSymbolAtLocation(entry);
  const exported = module && checker.getExportsOfModule(module).find(symbol => symbol.name === typeName);
  if (!exported) throw new Error(`Missing public type ${typeName} in ${packageName}`);
  const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
  const settings = checker.getDeclaredTypeOfSymbol(symbol);
  watch(declaration);
  for (const node of symbol.declarations ?? []) watch(node.getSourceFile().fileName);
  return new Map(settings.getProperties().map(property => {
    const node = property.valueDeclaration ?? property.declarations?.[0] ?? entry;
    watch(node.getSourceFile().fileName);
    const type = checker.getTypeOfSymbolAtLocation(property, node);
    const required = !(property.flags & ts.SymbolFlags.Optional);
    const signature = checker.typeToString(type, node,
      ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope);
    const description = ts.displayPartsToString(property.getDocumentationComment(checker));
    return [property.name, { name: property.name, signature, description, required }];
  }));
}

export function typeTables(authoredSettings, typeNotes) {
  return {
    name: 'showcase-type-tables',
    resolveId(id) {
      if (id.startsWith(moduleId)) return '\0' + id;
    },
    load(id) {
      if (!id.startsWith('\0' + moduleId)) return;
      const key = id.slice(moduleId.length + 1);
      const entries = authoredSettings[key];
      const declared = sources[key] && publicProperties(...sources[key], file => this.addWatchFile(file));
      const generated = [];
      if (declared) for (const [name, [description, defaultValue]] of Object.entries(typeNotes[key] ?? {})) {
        const property = declared.get(name);
        if (property) generated.push({ ...property, description, defaultValue });
        declared.delete(name);
      }
      const documented = entries.map(([name, signature, description, defaultValue]) =>
        ({ name, signature, description, defaultValue }));
      const rows = [...generated, ...(declared?.values() ?? []), ...documented].map(
        ({ name, signature, ...rest }) => ({ property: name, type: signature, ...rest }),
      );
      return 'export default ' + JSON.stringify(rows) + ';';
    },
  };
}
