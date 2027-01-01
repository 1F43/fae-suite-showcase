/** Prepares the deployment lockfile using the versions selected by the site check. */

import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { scope } from './package-versions.mjs';

const lockFile = 'package-lock.json';

function upToDate(packages, versions) {
  if (Object.entries(versions).some(([name, version]) => packages['node_modules/' + name]?.version !== version)) return false;
  return Object.entries(packages).every(([path, pkg]) => {
    const name = path.split('node_modules/').at(-1);
    return !Object.hasOwn(versions, name) || pkg.version === versions[name];
  });
}

function checkLock(locked, packages, versions) {
  if (!upToDate(packages, versions)) throw Error('Could not resolve a single current version of each suite package.');
  for (const path of new Set([...Object.keys(locked), ...Object.keys(packages)])) {
    if (!path.includes('node_modules/') || path.split('node_modules/').at(-1).startsWith(scope)) continue;
    if (packages[path]?.version !== locked[path]?.version) {
      throw Error('Update would change locked dependency ' + path);
    }
  }
}

export function syncPackages(versions) {
  const originalLock = readFileSync(lockFile, 'utf8');
  const locked = JSON.parse(originalLock).packages;
  if (upToDate(locked, versions)) return;

  const source = readFileSync('package.json', 'utf8');
  try {
    const manifest = JSON.parse(source);
    const deps = manifest.dependencies;
    for (const [name, version] of Object.entries(versions)) {
      deps[name] = (deps[name].startsWith('^') ? '^' : '') + version;
    }
    writeFileSync('package.json', JSON.stringify(manifest, null, 2) + '\n');
    execSync('npm install --package-lock-only --ignore-scripts --no-audit --no-fund --prefer-online', { stdio: 'inherit' });
    checkLock(locked, JSON.parse(readFileSync(lockFile, 'utf8')).packages, versions);
  } catch (error) {
    writeFileSync('package.json', source);
    writeFileSync(lockFile, originalLock);
    throw error;
  }
}
