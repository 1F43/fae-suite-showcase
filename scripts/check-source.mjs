import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const root = dirname(import.meta.dirname);
const read = file => readFileSync(file, 'utf8');
const { name } = JSON.parse(read(join(root, 'package.json')));
const scope = '@' + name.slice(0, -'-showcase'.length);
const brand = scope.slice(1).split('-')[0];
const repository = new RegExp('https://github[.]com/1F43/' + brand + '-(?:core|ui|grid|docking|docs|charts(?:-advanced)?|suite-showcase)(?=[/#"]|[.]git"|$)', 'g');
const packages = ['core', 'ui', 'grid', 'docking', 'docs', 'charts-core', 'charts-cartesian', 'charts-spatial'];
const reference = new RegExp('(?<![\\w-])' + scope + '/(?:' + packages.join('|') + ')(?![\\w-])', 'g');
const privacy = /(?:[a-z]:[/\\]+users[/\\]+|\/home\/[^/\s]+\/|\/users\/[^/\s]+\/|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|\bgh[pousr]_\w{30,}|\bAKIA[A-Z0-9]{16}\b)/i;
const attribution = /\b(?:generated|co-authored)[ -]by\b/i;
const tools = /\b(?:a(?:\.?i(?:icon)?|nthropic)|open[- ]?a\.?i|c(?:o[- ]?pilot|odex|laude)|(?:chat[- ]?)?g\.?p\.?t)\b/i;
const charts = /\b(?:(?:e|high|apex|re|am|lightweight-)charts|chart(?:ist|\.js)|z-?render|plot\.?ly)\b/i;
const ignored = new Set(['dist', 'node_modules', 'coverage', 'test-results', 'playwright-report']);

function check(file, line, number) {
  const clean = line.replaceAll('\\/', '/').replace(repository, '').replace(reference, '')
    .replaceAll('../' + scope.slice(1) + '-showcase/', '');
  const local = relative(root, file).replaceAll('\\', '/');
  const product = local === 'index.html' || local === 'src/products.ts';
  const text = clean.replaceAll(name, '').replaceAll(brand + '-docking-playground', '')
    .replaceAll(brand + '-docs', '').replaceAll(brand + '-charts', '')
    .replaceAll(brand + '-docking/', '');
  const words = text.replace(/\b(?:[A-Z]{2} ){10,}/g, '').replaceAll('_', ' ');
  if (privacy.test(line) || (product ? text.replaceAll(brand.toUpperCase() + ' ', '') : text).toLowerCase().includes(brand) || attribution.test(words) || tools.test(words) || charts.test(words)) {
    throw new Error(relative(root, file) + ':' + number + ' violates the source policy');
  }
}

function scan(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || ignored.has(entry.name) || entry.name === 'AGENTS.md') continue;
    const file = join(dir, entry.name);
    if (entry.isDirectory()) scan(file);
    else if (entry.name === 'package-lock.json') {
      for (const key of Object.keys(JSON.parse(read(file)).packages)) check(file, key, 0);
    } else if (/\.(?:[cm]?[jt]sx?|vue|s?css|html?|svg|md|json|ya?ml)$/i.test(entry.name)) {
      check(file, entry.name, 0);
      read(file).split(/\r?\n/).forEach((line, i) => check(file, line, i + 1));
    }
  }
}

scan(root);
