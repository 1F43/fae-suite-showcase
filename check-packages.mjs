/** Checks that the showcase resolves its package dependencies from the expected exports. */

import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const manifest = dir => JSON.parse(readFileSync(resolve(dir, 'package.json'), 'utf8'));
const packages = Object.keys(manifest(import.meta.dirname).dependencies)
  .filter(name => name.startsWith('@fae-suite/core'.split('/')[0] + '/'));

for (const name of packages) {
  const dir = resolve(import.meta.dirname, 'node_modules', name);
  const { exports } = manifest(dir);
  assert.ok(exports['./styles.css'], name);
  if (exports['./*']) {
    const patterns = exports['./*'];
    delete exports['./*'];
    delete exports['./*.css'];
    for (const file of readdirSync(resolve(dir, 'dist/entries'), { recursive: true })) {
      const path = file.replaceAll('\\', '/');
      if (path.endsWith('.css')) exports['./' + path] = './dist/entries/' + path;
      if (!path.endsWith('.js')) continue;
      const id = path.slice(0,-3);
      exports['./' + id] = Object.fromEntries(Object.entries(patterns).map(([k, v]) => [k, v.replace('*', id)]));
    }
  }
  const adapters = new Map();
  let count = 0;
  for (const [key, target] of Object.entries(exports)) {
    for (const file of typeof target === 'string' ? [target] : Object.values(target)) {
      assert.ok(existsSync(resolve(dir, file)), name + ' ' + file);
    }
    if (!target.import) continue;
    const specifier = name + key.slice(1);
    if (key.endsWith('/angular')) {
      const compiler = createRequire(import.meta.resolve(specifier)).resolve('@angular/compiler');
      await import(pathToFileURL(compiler));
    }
    const mod = await import(specifier);
    if (['./react', './element', './vue', './angular'].includes(key)) adapters.set(key.slice(2), mod);
    if (target.import.includes('/entries/')) {
      assert.ok(Object.keys(mod).length, specifier);
      assert.ok(exports[key.split('/').slice(0,2).join('/') + '.css'], specifier + ' stylesheet');
    }
    count++;
  }
  if (exports['./combo-box']) {
    for (const [adapter, mod] of adapters) {
      for (const symbol of Object.keys(mod)) {
        const control = adapter === 'element' ? symbol.replace(/^define/, '') : symbol;
        if (!/^[A-Z][a-zA-Z0-9]*$/.test(control)) continue;
        const slug = control === 'ApplicationTabControl' ? 'application-tabs' : control.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
        const entry = name + '/' + slug + '/' + adapter;
        assert.equal((await import(entry))[symbol], mod[symbol], entry);
        assert.ok(exports['./' + slug + '.css'], entry);
      }
    }
  }
  console.log(name, count, 'server imports');
}

for (const [specifier, component, props] of [
  ['@fae-suite/ui/accordion/react', 'Accordion', { summary: 'Details' }],
  ['@fae-suite/grid/property-grid/react', 'PropertyGrid', { schema: [], values: {} }],
  ['@fae-suite/docking/react', 'Splitter', { orientation: 'vertical', label: 'Resize' }],
]) {
  const view = (await import(specifier))[component];
  assert.match(renderToString(createElement(view, props)), /<[a-z]/, specifier);
}
console.log('Rendered the UI, Grid and Docking hosts on the server.');
