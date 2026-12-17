/** Runs the showcase checks that verify its built site and examples. */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(import.meta.dirname, 'dist');
const read = file => readFileSync(join(dist, file), 'utf8');
const origin = 'https://suite.invalid';
const siteBase = process.env.SITE_BASE || '/';
const pages = new Map();
const chunks = readdirSync(join(dist, 'assets'));
const manuals = new Map();
const errors = [];
const frameworkGuides = new Set();
const setupGuides = new Set();
let components = 0, installs = 0;
function requirePage(test, message) {
  if (!test) errors.push(message);
}
for (const name of readdirSync(dist, { recursive: true })) {
  const file = name.replaceAll('\\', '/');
  if (!/(^|\/)index\.html$/.test(file)) continue;
  const path = siteBase + file.slice(0, -'index.html'.length);
  const html = read(file);
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]));
  const stateText = html.match(/<script id="docs-state"[^>]*>(.*?)<\/script>/s)?.[1];
  pages.set(path, { html, ids });
  if (html.includes('<meta http-equiv="refresh"')) continue;
  if (!stateText) {
    requirePage(html.includes('data-demo="') && /<h1(?:\s|>)/.test(html), path + ' has no product demo or headline');
    continue;
  }
  const { base, title } = JSON.parse(stateText);
  requirePage(path.startsWith(base) && base !== siteBase, path + ' is outside its manual');
  requirePage(html.includes('href="' + siteBase + 'assets/' + base.slice(siteBase.length, -1) + '.svg"'), path + ' is missing its product icon');
  requirePage(html.includes('<title>') && html.includes(title), path + ' is missing its product title');
  if (!manuals.has(base)) manuals.set(base, new Set());
  manuals.get(base).add(path);
  for (const group of html.split(/<div (?:data-docs-code-group|data-example="guide-files")>/).slice(1)) {
    const block = group.split('</div>\n</div>')[0];
    const labels = [...block.matchAll(/data-code-label="([^"]+)"/g)].map(match => match[1]);
    if (!labels.some(label => ['React', 'Vue', 'Angular', 'Web Components'].includes(label))) continue;
    frameworkGuides.add(base);
    for (const framework of ['TypeScript', 'React', 'Vue', 'Angular', 'Web Components'])
      requirePage(labels.includes(framework), path + ' is missing the ' + framework + ' example');
  }
  for (const [, group] of html.matchAll(/<div class="install"[^>]*><dl>([\s\S]*?)<\/dl>/g)) {
    for (const name of ['npm', 'pnpm', 'Yarn', 'Bun'])
      requirePage(group.includes('<dt>' + name + '</dt><dd><code>'), path + ' is missing ' + name);
  }
  requirePage(!/<(?:pre|p|li)[^>]*>[^<]*<code[^>]*>npm (?:init|install|run)\b/.test(html), path + ' has an npm-only command');
  const componentsOnPage = [...html.matchAll(/data-example="component"(?: data-component-id="([\w-]+)")?/g)];
  for (const [index, match] of componentsOnPage.entries()) {
    components++;
    const id = match[1] ?? path.slice(siteBase.length).split('/')[1];
    const prefix = index === 0 ? '' : id + '-';
    for (const section of ['preview', 'interaction', 'api-reference', 'integration', 'troubleshooting'])
      requirePage(ids.has(prefix + section), path + ' is missing ' + prefix + section);
    requirePage(ids.has('related'), path + ' is missing related components');
    for (const framework of ['typescript', 'react', 'vue', 'angular', 'element']) {
      const source = '_showcase-example_' + id + '_' + framework + '_source-';
      requirePage(chunks.some(file => file.startsWith(source)), path + ' is missing ' + id + ' ' + framework + ' source');
    }
  }
  for (const [, packages] of html.matchAll(/data-packages="([^"]+)"/g)) {
    installs++;
    setupGuides.add(base);
    for (const command of ['npm install', 'pnpm add', 'yarn add', 'bun add'])
      requirePage(html.includes('<code>' + command + ' ' + packages + '</code>'), path + ' missing ' + command);
  }
  requirePage(!/(?:file:\.\.\/|workspace:\*|node_modules\/|[A-Z]:\\\\CodeProjects)/.test(html),
    path + ' contains a local package reference');
}
const destinations = new Set();
for (const [path, { html }] of pages) {
  for (const [, href] of html.matchAll(/<(?:a|link|img|script)\s[^>]*?(?:href|src)="([^"]+)"/g)) {
    const url = new URL(href, origin + path);
    if (url.origin !== origin || destinations.has(url.href)) continue;
    destinations.add(url.href);
    requirePage(url.pathname.startsWith(siteBase), path + ' links outside the site at ' + href);
    const page = pages.get(url.pathname);
    if (page && url.hash) {
      requirePage(page.ids.has(decodeURIComponent(url.hash.slice(1))), path + ' links to missing section ' + href);
    } else if (!page) {
      requirePage(!url.pathname.endsWith('/') && existsSync(join(dist, decodeURIComponent(url.pathname.slice(siteBase.length)))),
        path + ' links to missing file ' + href);
    }
  }
}
requirePage(!pages.has(siteBase + 'manual/') && !pages.has(siteBase + 'docs/starter/') && !pages.has(siteBase + 'docs/timer/'), 'Unexpected standalone sample site');
let articles = 0;
for (const [base, paths] of manuals) {
  requirePage(setupGuides.has(base), base + ' is missing installation instructions');
  requirePage(frameworkGuides.has(base), base + ' is missing a framework guide');
  const folder = base.slice(siteBase.length);
  if (folder !== 'core/') {
    const product = siteBase + 'products/' + folder;
    requirePage(pages.has(product), 'Missing product page ' + product);
  }
  const index = JSON.parse(read(folder + 'assets/search.json'));
  const indexed = new Set(index.pages.map(page => page.url));
  for (const path of paths) requirePage(indexed.has(path), 'Missing from search ' + path);
  for (const path of indexed) requirePage(paths.has(path), base + ' indexes another product or a missing page ' + path);
  articles += paths.size;
}
const publicManuals = ['charts', 'core', 'docking', 'docs', 'grid', 'ui'];
requirePage(!existsSync(join(dist, 'advanced')), 'Unexpected private manual in the public site');
requirePage(manuals.size === publicManuals.length && publicManuals.every(name => manuals.has(siteBase + name + '/')),
  'The build must contain exactly the public manuals');
requirePage(installs > 0 && components > 0, 'No install blocks or component previews');
console.log({ articles, manuals: manuals.size, components, installs, destinations: destinations.size });
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
}
