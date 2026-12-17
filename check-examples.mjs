/** Checks the built documentation reader and its mounted examples in a browser. */

import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const dist = join(import.meta.dirname, 'dist');
const temp = join(import.meta.dirname, '.cache');
mkdirSync(temp, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.TMPDIR = process.env.XDG_CACHE_HOME = temp;
const frameworks = ['TypeScript', 'React', 'Vue', 'Angular', 'Web Components'];
const pending = [];
const errors = [];
let articles = 0, examples = 0;
for (const file of readdirSync(dist, { recursive: true })) {
  if (!file.endsWith('index.html')) continue;
  const html = readFileSync(join(dist, file), 'utf8');
  if (!html.includes('id="docs-state"')) continue;
  const route = '/' + file.replaceAll('\\', '/').slice(0, -'index.html'.length);
  articles++;
  const keys = [...html.matchAll(/data-example="([^"]+)"/g)].map(match => match[1])
    .filter(key => !['install', 'article-source'].includes(key));
  if (keys.length) pending.push({ route, keys });
}

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-breakpad', '--disable-crash-reporter', '--disable-gpu-shader-disk-cache'],
});
async function checkArticles() {
  const page = await browser.newPage({ baseURL: process.env.PREVIEW_URL || 'http://127.0.0.1:4400/' });
  page.setDefaultTimeout(8500);
  page.on('pageerror', error => errors.push(page.url() + ' ' + error.message));
  while (pending.length) {
    const { route, keys } = pending.shift();
    try {
      await page.goto(route.slice(1));
      const offsets = new Map();
      for (const key of keys) {
        if (key === 'preview-source') continue;
        const source = { steps: 'preview-source', locale: 'view-source', 'reading-width': 'view-source', theme: 'view-source' }[key] ?? key;
        if (key === 'view-source' && keys.some(k => ['theme', 'locale', 'reading-width'].includes(k))) continue;
        const offset = offsets.get(source) ?? 0;
        const host = page.locator(`[data-example="${source}"]`).nth(offset);
        offsets.set(source, offset + 1);
        await host.scrollIntoViewIfNeeded();
        if (key === 'state' && route === '/core/') {
          await host.getByRole('button', { name: 'Page size 25', exact: true }).click();
          await host.getByRole('button', { name: 'Page size 50', exact: true }).waitFor();
          examples++;
          continue;
        }
        const tabs = host.locator('[role="tablist"][aria-label="Framework"] [role="tab"]');
        await tabs.first().waitFor({ state: 'attached' });
        await page.waitForFunction(element => !element.matches('[aria-busy="true"]') &&
          !element.querySelector('[aria-busy="true"]'), await host.elementHandle());
        const names = await tabs.allTextContents();
        if (frameworks.some(name => !names.includes(name))) errors.push(route + ' ' + key + ' has ' + names.join(', '));
        const controls = await host.locator('[aria-label="Source file"]').count();
        if (!controls) errors.push(route + ' ' + key + ' has no file selector');
        if (await host.getByText(/Source could not be loaded|The example could not load|Preview could not start|The interactive demo could not load/).count())
          errors.push(route + ' ' + key + ' failed to load');
        if (key === 'component' && !await host.locator('.docs-component:not([inert])').count())
          errors.push(route + ' ' + (await host.getAttribute('data-component-id')) + ' did not mount a live view');
        examples++;
      }
    } catch (error) { errors.push(route + ' ' + error.message.split('\n')[0]); }
  }
}
try {
  await Promise.all([checkArticles(), checkArticles()]);
} finally { await browser.close(); }
if (!articles || !examples || errors.length) throw Error(errors.join('\n') || 'Build the manuals first.');
console.log({ articles, examples, frameworks: frameworks.length });
