/** Inspects built showcase bundles for invalid dependencies and unexpected output. */

import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { basename } from 'node:path';

const cases = [
  ['@fae-suite/ui', '*'],
  ['@fae-suite/ui', 'createCheckbox'],
  ['@fae-suite/ui/checkbox', 'createCheckbox'],
  ['@fae-suite/ui/checkbox/react', 'Checkbox'],
  ['@fae-suite/ui/checkbox/vue', 'Checkbox'],
  ['@fae-suite/ui/checkbox/angular', 'Checkbox'],
  ['@fae-suite/ui/checkbox/element', 'defineCheckbox'],
  ['@fae-suite/ui/close-icon/react', 'CloseIcon'],
  ['@fae-suite/ui/accordion', 'createAccordion'],
  ['@fae-suite/ui/combo-box', 'createComboBox'],
  ['@fae-suite/ui/file-tree', 'createFileTree'],
  ['@fae-suite/ui/temporal-picker', 'createTemporalPicker'],
  ['@fae-suite/grid', 'createDataGrid'],
  ['@fae-suite/grid/property-grid', 'createPropertyGrid'],
  ['@fae-suite/docking/splitter/vue', 'Splitter'],
  ['@fae-suite/charts-cartesian/dashboard/category', 'categoryChart'],
  ['@fae-suite/charts-cartesian/dashboard', 'createDashboardChart'],
  ['@fae-suite/charts-spatial/canvas', 'createSpatialChart'],
  ['@fae-suite/charts-spatial/fields', 'volumeSeries'],
];

console.log('Import | Export | JS gzip bytes | CSS gzip bytes | Deferred JS gzip bytes | Font bytes');
for (const [pkg, name] of cases) {
  const { outputFiles, metafile } = await build({
    stdin: { contents: 'export ' + (name === '*' ? '*' : '{' + name + '}') + ' from "' + pkg + '"', resolveDir: import.meta.dirname },
    outdir: 'measure', platform: 'browser', write: false, bundle: true, format: 'esm',
    loader: { '.woff2': 'file' },
    minify: true, splitting: true, metafile: true, external: ['react', 'react-dom', 'vue', '@angular/*'],
  });
  if (pkg.startsWith('@fae-suite/charts-cartesian/') || pkg.startsWith('@fae-suite/charts-spatial/')) {
    const excluded = pkg.startsWith('@fae-suite/charts-spatial') ? 'cartesian' : 'spatial';
    for (const file of Object.keys(metafile.inputs)) assert.ok(!file.includes('packages/' + excluded + '/') && !file.includes('charts-' + excluded + '/'), file);
  }
  const initial = new Set();
  function visit(file) {
    if (initial.has(file)) return;
    initial.add(file);
    for (const ref of metafile.outputs[file].imports)
      if (!ref.external && ref.kind !== 'dynamic-import') visit(ref.path);
  }
  visit('measure/stdin.js');
  if (pkg === '@fae-suite/grid') {
    for (const file of initial) {
      for (const input of Object.keys(metafile.outputs[file].inputs)) {
        assert.ok(!/\/(?:jspdf|fflate)\//.test(input), 'Export dependency in the initial bundle: ' + input);
      }
    }
  }
  let js = 0, css = 0, lazy = 0, fonts = 0;
  for (const file of outputFiles) {
    if (file.path.endsWith('.woff2')) {
      fonts += file.contents.length;
      continue;
    }
    const bytes = gzipSync(file.contents).length;
    if (file.path.endsWith('.css')) css += bytes;
    else if (initial.has('measure/' + basename(file.path))) js += bytes;
    else lazy += bytes;
  }
  if (pkg.startsWith('@fae-suite/ui/checkbox')) {
    assert.ok(css && js, pkg);
    assert.equal(lazy, 0, pkg + ' should not emit unrelated chunks');
    assert.ok(!Object.keys(metafile.inputs).some(path => path.endsWith('/dom/codeHighlight.js')), pkg);
  }
  console.log([pkg, name, js, css, lazy, fonts].join(' | '));
}
