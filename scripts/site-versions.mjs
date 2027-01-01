/** Skips unchanged scheduled deployments and records the packages used by a successful build. */

import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { names, publishedVersions } from './package-versions.mjs';
import { syncPackages } from './sync-packages.mjs';

const file = 'package-versions.json';

// A scheduled run can replace a queued push even when the packages haven't changed.
function snapshot(packages) {
  return { revision: process.env.GITHUB_SHA ?? null, packages };
}

async function needsDeployment(versions) {
  if (process.env.GITHUB_EVENT_NAME !== 'schedule') return true;
  const url = new URL(file, process.env.SITE_URL.replace(/\/?$/, '/'));
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
  if (response.status === 404) return true;
  if (!response.ok) throw Error('Cannot read deployed versions: HTTP ' + response.status);
  return !isDeepStrictEqual(await response.json(), snapshot(versions));
}

if (process.argv.includes('--prepare')) {
  const versions = await publishedVersions();
  const deploy = await needsDeployment(versions);
  if (deploy) syncPackages(versions);
  console.log(deploy ? 'Building the site.' : 'The published packages are already deployed.');
  appendFileSync(process.env.GITHUB_OUTPUT, 'deploy=' + deploy + '\n');
} else if (process.argv.includes('--record')) {
  const versions = Object.fromEntries(names.map(name => {
    const pkg = JSON.parse(readFileSync('node_modules/' + name + '/package.json', 'utf8'));
    return [name, pkg.version];
  }));
  writeFileSync('dist/' + file, JSON.stringify(snapshot(versions), null, 2) + '\n');
}
