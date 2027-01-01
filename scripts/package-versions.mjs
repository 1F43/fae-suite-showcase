/** Finds the public suite packages used by a site or a standalone example. */

import { readFileSync } from 'node:fs';

const scope = '@fae-suite/core'.split('/')[0] + '/';
export const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
export const names = Object.keys(manifest.dependencies).filter(name => name.startsWith(scope));

async function latestVersion(name) {
  const response = await fetch('https://registry.npmjs.org/' + name.replace('/', '%2F'), {
    headers: { Accept: 'application/vnd.npm.install-v1+json', 'Cache-Control': 'no-cache' },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw Error('Cannot check ' + name + ': registry returned ' + response.status);
  const { versions } = await response.json();
  const stable = Object.keys(versions).filter(version => /^\d+\.\d+\.\d+$/.test(version));
  if (!stable.length) throw Error('No stable release for ' + name);
  return stable.sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1);
}

export async function publishedVersions() {
  return Object.fromEntries(await Promise.all(names.map(async name => [name, await latestVersion(name)])));
}
