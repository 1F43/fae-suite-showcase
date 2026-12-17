/** Exercises showcase pages and user controls in a browser. */

import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const temp = join(import.meta.dirname, '.cache');
mkdirSync(temp, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.TMPDIR = process.env.XDG_CACHE_HOME = temp;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-breakpad', '--disable-crash-reporter', '--disable-gpu-shader-disk-cache'],
});
const page = await browser.newPage({ baseURL: 'http://127.0.0.1:4400', colorScheme: 'dark' });
page.setDefaultTimeout(6500);
const issues = [];
page.on('pageerror', error => issues.push(error.message));
page.on('response', response => {
  if (response.status() >= 400) issues.push(response.status() + ' ' + response.url());
});

async function open(url) {
  await page.goto(url, { waitUntil: 'networkidle' });
  assert.equal(page.url(), new URL(url, page.url()).href);
}

async function checkWheel(name) {
  const field = page.getByRole('spinbutton', { name, exact: true });
  await field.hover();
  assert.equal(await field.evaluate(el => el.matches(':focus')), false);
  const initial = Number(await field.inputValue());
  const scrollTop = await page.evaluate(() => window.scrollY);
  const input = await field.elementHandle();
  for (const delta of [-100, 100]) {
    await page.mouse.wheel(0, delta);
    const expected = delta < 0 ? initial + 1 : initial;
    await page.waitForFunction(({ input, expected }) => Number(input.value) === expected, { input, expected });
    assert.equal(await page.evaluate(() => window.scrollY), scrollTop);
  }
}

async function checkLayout() {
  const problems = await page.evaluate(() => {
    const failures = [];
    const root = document.documentElement;
    if (root.scrollWidth > innerWidth) failures.push('Horizontal page overflow');
    const reference = document.body.appendChild(document.createElement('span'));
    reference.hidden = true;
    reference.style.color = 'var(--border-color)';
    reference.style.fontSize = 'var(--font-size)';
    const expected = getComputedStyle(reference);
    const sizes = [expected.fontSize];
    const edge = expected.color;
    reference.style.color = 'color-mix(in srgb, var(--border-color) 60%, transparent)';
    const defaultFocus = expected.color;
    for (const token of ['--focus-ring', '--ui-control-focus']) {
      reference.style.color = 'var(' + token + ')';
      if (expected.color !== defaultFocus) failures.push(token + ' overrides the UI default');
    }
    reference.style.fontSize = 'var(--heading-size)';
    sizes.push(expected.fontSize);
    const hero = document.querySelector('.welcome');
    hero?.append(reference);
    reference.style.fontSize = 'var(--suite-display-size)';
    const display = expected.fontSize;
    if (hero && innerWidth >= 1024 && parseFloat(display) < 2 * parseFloat(sizes[1])) failures.push('Small headline');
    reference.style.fontSize = 'var(--docs-lead-size)';
    const lead = expected.fontSize;
    reference.style.fontSize = 'var(--docs-title-size)';
    const title = expected.fontSize;
    reference.style.fontSize = 'var(--docs-body-size)';
    const bodySize = expected.fontSize;
    reference.style.fontSize = 'var(--docs-section-size)';
    const sectionSize = expected.fontSize;
    reference.style.fontSize = 'var(--docs-subsection-size)';
    const subsectionSize = expected.fontSize;
    reference.remove();
    const rgb = color => color.match(/[\d.]+/g).slice(0, 3).map(Number);
    for (const node of document.querySelectorAll('.demo-frame')) {
      const style = getComputedStyle(node);
      if (style.borderTopColor !== edge) failures.push('Wrong border on ' + node.className);
      if (style.boxShadow === 'none') failures.push('Missing shadow on ' + node.className);
      const fill = rgb(style.backgroundColor);
      if (rgb(edge).some((channel, i) => channel >= fill[i])) failures.push('Raised border on ' + node.className);
    }
    for (const node of document.querySelectorAll('body *:not(script,style,svg *)')) {
      if (!node.checkVisibility() || !Array.from(node.childNodes).some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const size = getComputedStyle(node).fontSize;
      const allowed = node.closest('.welcome h1') ? [display]
        : node.closest('.welcome-actions') ? [innerWidth <= 600 ? bodySize : lead]
        : node.matches('.library-head h2') ? [innerWidth <= 600 ? sectionSize : title]
        : node.matches('.article-head h1') ? [title]
        : node.closest('.article-head .lead,.guide-page > strong') ? [lead]
        : node.matches('article > h2,.docs-example-info h2,.docs-example-api h2,.product-section-heading h2,.product-guides h2') ? [sectionSize]
        : node.matches('article > h3') ? [subsectionSize]
        : node.closest('#article article') ? [...sizes, bodySize]
        : node.closest('.welcome p,.library-head p,.library-head .library-name') ? [lead]
        : node.closest('.overview .intro p,.product-section-heading p,.guide,.example figcaption,.ui-showcase-card,.demo-docs .guide-page p,.placement-instructions') ? [...sizes, bodySize]
        : sizes;
      if (!allowed.includes(size)) failures.push(node.className + ' uses ' + size);
    }
    for (const region of document.querySelectorAll('.mast-inner,.intro,.demo-frame,#libraries,.docs-stage,.docs-preview')) {
      if (region.scrollWidth > region.clientWidth + 1) failures.push('Overflow in ' + region.className);
    }
    const theme = document.querySelector('.docs-header .ui-theme-switch');
    const back = document.querySelector('.docs-header .suite-back');
    if (theme && back && (theme.offsetHeight !== back.offsetHeight || theme.offsetWidth !== back.offsetHeight))
      failures.push('Theme switch does not match header controls');
    return [...new Set(failures)];
  });
  assert.deepEqual(problems, [], page.url() + ' ' + problems.join(', '));
}

try {
  await page.setViewportSize({ width: 1366, height: 850 });
  await open('/');
  await checkLayout();
  const headline = page.locator('.headline-feature');
  const wave = page.locator('.hero-sky svg path').first();
  const sizes = await page.locator('.welcome-actions button, .library-head button').evaluateAll(
    buttons => buttons.map(button => [button.offsetWidth, button.offsetHeight]));
  const libraries = await page.locator('#libraries [data-demo]').evaluateAll(nodes => nodes.map(node => node.dataset.demo));
  for (const id of ['ui', 'charts', 'grid', 'docking', 'docs']) assert(libraries.includes(id));
  assert.equal(sizes.length, libraries.length + 1);
  for (const size of sizes.slice(1)) {
    assert.deepEqual(size, sizes[1]);
    assert(sizes[0][1] > size[1]);
  }
  const initialWave = await wave.getAttribute('d');
  await page.mouse.move(120, 110);
  const initialHeadline = await headline.textContent();
  await page.waitForFunction(text => document.querySelector('.headline-feature').textContent !== text, initialHeadline);
  assert.notEqual(await wave.getAttribute('d'), initialWave);
  assert.equal(await page.locator('.motion-control,.gallery-core').count(), 0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => document.querySelector('.headline-feature').textContent === '90+ components');
  const still = await wave.getAttribute('d');
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await wave.getAttribute('d'), still);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('button', { name: 'Get started' }).press('ArrowDown');
  await page.getByRole('menuitem', { name: 'Grid', exact: true }).waitFor();
  await page.keyboard.press('Escape');
  const header = page.locator('header').getByRole('navigation', { name: 'Libraries' });
  assert.equal(await header.getByRole('link', { name: 'Docking', exact: true }).getAttribute('href'), '/products/docking/');
  await header.getByRole('button', { name: 'Docking links' }).press('ArrowDown');
  await header.getByRole('link', { name: 'Documentation', exact: true }).waitFor();
  await page.keyboard.press('Escape');

  const deck = page.locator('.gallery-ui');
  const explorer = page.locator('.gallery-docking');
  const chart = page.locator('.gallery-charts');
  await deck.getByRole('tab', { name: 'Color' }).click();
  await deck.getByText('Color picker', { exact: true }).filter({ visible: true }).first().waitFor();
  await deck.getByRole('tab', { name: 'Tabs', exact: true }).click();
  await deck.getByText('Form inputs', { exact: true }).waitFor();
  await deck.getByRole('button', { name: 'Open another topic' }).click();
  await deck.getByText('Reduced motion', { exact: true }).waitFor();
  await deck.getByRole('tab', { name: 'Code' }).click();
  await deck.getByLabel('Sample code').fill('123456');
  await deck.getByText('Code complete').waitFor();
  await deck.getByRole('tab', { name: 'Dates' }).click();
  await deck.getByRole('button', { name: 'Preview plan' }).click();
  await deck.getByText(/Test and release by/).waitFor();
  await chart.scrollIntoViewIfNeeded();
  const bars = chart.getByRole('button', { name: 'Bars' });
  await bars.click();
  assert.equal(await bars.getAttribute('aria-pressed'), 'false');
  await bars.click();
  assert.equal(await chart.getByRole('button', { name: 'Reset view' }).count(), 0);
  const plot = await chart.locator('.energy-plot').boundingBox();
  await page.mouse.move(plot.x + plot.width * .4, plot.y + plot.height * .35);
  const tooltip = page.locator('.chart-tooltip:visible').filter({ hasText: 'Latency' });
  await tooltip.waitFor();
  const live = async () => {
    const canvas = chart.locator('canvas').first();
    const image = await canvas.evaluate(node => node.toDataURL());
    await page.waitForFunction(previous => document.querySelector('.energy-plot canvas').toDataURL() !== previous, image);
  };
  await live();
  await tooltip.waitFor();
  await page.mouse.down();
  await page.mouse.move(plot.x + plot.width * .5, plot.y + plot.height * .35, { steps: 6 });
  await live();
  await page.mouse.up();
  await page.mouse.wheel(0, -120);
  await live();
  await page.mouse.move(plot.x + plot.width * .65, plot.y + plot.height * .82);
  await page.locator('.chart-tooltip:visible').filter({ hasText: 'Area' }).waitFor();
  const grid = page.locator('.gallery-grid');
  await grid.scrollIntoViewIfNeeded();
  const list = grid.getByRole('grid', { name: 'UI components' });
  const properties = grid.getByRole('grid', { name: 'Component properties' });
  await list.getByText('Number input', { exact: true }).click();
  await checkWheel('Size');
  await properties.getByRole('spinbutton', { name: 'Step' }).fill('4');
  await list.getByRole('spinbutton', { name: 'Size' }).press('ArrowUp');
  assert.equal(await properties.getByRole('spinbutton', { name: 'Value' }).inputValue(), '20');
  async function resize(grip, dx) {
    const bounds = await grip.boundingBox();
    const x = bounds.x + bounds.width / 2, y = bounds.y + bounds.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y, { steps: 5 });
    await page.mouse.up();
    assert(Math.abs((await grip.boundingBox()).x - bounds.x - dx) < 3);
  }
  await resize(grid.getByRole('separator', { name: 'Resize Component' }), 12);
  await resize(grid.getByRole('separator', { name: 'Resize Property' }), 14);
  const heading = list.getByRole('columnheader').nth(1);
  await heading.getByRole('button', { name: 'Group', exact: true }).click();
  assert.equal(await heading.getAttribute('aria-sort'), 'descending');
  await heading.locator('.data-grid-sort-indicator svg').waitFor();
  await grid.getByRole('separator', { name: 'Resize panels' }).press('ArrowLeft');
  await grid.getByRole('button', { name: 'Filter Component' }).click();
  await page.keyboard.press('Escape');
  await explorer.scrollIntoViewIfNeeded();
  const splits = explorer.getByRole('separator', { name: 'Resize panels' });
  await splits.first().waitFor();
  assert.equal(await splits.count(), 4);
  for (const orientation of ['vertical', 'horizontal']) {
    const dividers = explorer.locator('[aria-label="Resize panels"][aria-orientation="' + orientation + '"]');
    await dividers.first().hover({ trial: true });
    const bounds = await dividers.first().boundingBox();
    const x = bounds.x + bounds.width / 2, y = bounds.y + bounds.height / 2;
    const dx = orientation === 'vertical' ? -24 : 0;
    const dy = orientation === 'horizontal' ? -20 : 0;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 5 });
    await page.mouse.up();
    assert(await dividers.evaluateAll((elements, [x, y, dx, dy]) => elements.some(el => {
      const bounds = el.getBoundingClientRect();
      return dx ? Math.abs(bounds.x - x - dx) < 3 && bounds.top <= y && bounds.bottom >= y
        : Math.abs(bounds.y - y - dy) < 3 && bounds.left <= x && bounds.right >= x;
    }), [dx ? bounds.x : x, dy ? bounds.y : y, dx, dy]));
  }
  const channel = explorer.getByRole('grid', { name: 'Live channel readings' });
  const reading = channel.getByRole('row').nth(1);
  await reading.waitFor();
  const before = await reading.textContent();
  await page.waitForFunction(value => document.querySelector('.gallery-docking [aria-label="Live channel readings"] [role="rowgroup"] [role="row"]')?.textContent !== value, before);
  await explorer.scrollIntoViewIfNeeded();
  const source = await explorer.getByRole('tab', { name: 'Spectrum' }).boundingBox();
  const target = await explorer.getByRole('tabpanel', { name: 'Waveform' }).boundingBox();
  await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 6 });
  const preview = await explorer.locator('.dock-drop-preview').boundingBox();
  assert(preview.x > target.x && preview.width < target.width);
  await page.mouse.up();
  const group = explorer.getByRole('tablist').filter({ hasText: 'Waveform' });
  assert.equal(await group.getByRole('tab', { name: 'Spectrum' }).getAttribute('aria-selected'), 'true');
  await group.getByRole('tab', { name: 'Waveform' }).click();
  await explorer.getByLabel('Live signal waveform').waitFor();
  const guide = page.locator('.gallery-docs');
  await guide.scrollIntoViewIfNeeded();
  await guide.getByRole('button', { name: 'Filter Group' }).click();
  await page.getByRole('checkbox', { name: /Editing \(2\)/ }).press('Space');
  await page.keyboard.press('Escape');
  assert.equal(await guide.getByRole('gridcell', { name: 'Editing', exact: true }).count(), 0);
  await guide.getByLabel('Find a guide').fill('keyboard');
  await guide.getByRole('button', { name: 'Keyboard shortcuts', exact: true }).click();
  await guide.getByRole('button', { name: 'Open a library menu' }).click();
  await guide.getByText('Focus its chevron', { exact: false }).waitFor();
  assert.equal(await page.locator('a.ui-standard-button').count(), 0);
  const docs = page.locator('#libraries .library-head button.ui-standard-button');
  assert.equal(await docs.count(), libraries.length);
  await docs.first().press('Enter');
  await page.waitForURL('**/ui/');

  await open('/products/docking/');
  const workspace = page.locator('.demo-docking');
  await workspace.getByLabel('Live frequency spectrum').waitFor();

  await open('/products/docs/');
  await page.locator('.demo-docs').getByRole('grid', { name: 'Filterable component list' }).waitFor();
  await open('/docs/previews/#share-settings-across-frameworks');
  await checkWheel('Duration in seconds');
  await open('/products/ui/');
  const release = page.locator('.demo-ui');
  await release.getByRole('button', { name: 'Environment' }).click();
  await page.getByRole('option', { name: 'Staging' }).click();
  assert.match(await release.locator('.release-summary').textContent(), /staging\.example\.test/);
  await release.getByRole('checkbox', { name: 'Run preflight checks' }).press('Space');
  assert.match(await release.locator('.release-summary').textContent(), /checks skipped/);

  await open('/products/grid/');
  const editor = page.locator('.demo-grid');
  await editor.getByText('Meter', { exact: true }).click();
  await editor.getByRole('button', { name: 'Tone', exact: true }).click();
  await page.getByRole('option', { name: 'warning' }).click();
  await editor.getByRole('spinbutton', { name: 'Value' }).fill('83');
  assert.equal(await editor.getByRole('meter').getAttribute('aria-valuenow'), '83');
  await editor.getByLabel('Find a component').fill('zz-no-result');
  await editor.getByText('No matching components.').waitFor();
  await editor.getByRole('button', { name: 'Clear search' }).click();
  assert.equal(await editor.getByRole('meter').getAttribute('aria-valuenow'), '83');

  await open('/products/docking/');
  await workspace.getByRole('separator', { name: 'Resize panels' }).first().waitFor();
  const splitter = workspace.locator('[aria-label="Resize panels"][aria-orientation="vertical"]').first();
  await splitter.press('ArrowLeft');
  await workspace.getByRole('grid', { name: 'Live channel readings' }).waitFor();

  await open('/products/charts/');
  const heatmap = page.locator('.demo-charts');
  await heatmap.getByRole('button', { name: 'Wait time' }).click();
  await heatmap.locator('[aria-label="Wait time by weekday and hour"]').waitFor();

  await page.setViewportSize({ width: 320, height: 760 });
  await open('/');
  await explorer.scrollIntoViewIfNeeded();
  await explorer.getByRole('tab', { name: 'Channels' }).click();
  await explorer.getByRole('grid', { name: 'Live channel readings' }).waitFor();
  await explorer.getByRole('tab', { name: 'Spectrum' }).click();
  await explorer.getByLabel('Live frequency spectrum').waitFor();
  await guide.scrollIntoViewIfNeeded();
  await guide.getByRole('grid', { name: 'Filterable component list' }).waitFor();
  await guide.getByRole('button', { name: 'Filter Group' }).waitFor();
  await checkLayout();
  await page.setViewportSize({ width: 360, height: 780 });
  await open('/products/ui/');
  const environment = page.getByRole('button', { name: 'Environment', exact: true });
  await environment.click();
  await page.getByRole('option', { name: 'Production' }).click();
  assert.match(await page.locator('.release-summary').textContent(), /production\.example\.test/);
  await page.locator('.theme-switch button').click();
  await page.locator('html.light-theme').waitFor();
  await checkLayout();
  await open('/ui/colors/');
  const back = page.locator('.top-actions a').last();
  assert.equal(await back.getAttribute('aria-label'), 'Back to suite');
  assert.equal(await back.getAttribute('href'), '/');
  await page.getByRole('button', { name: 'Label color', exact: true }).click();
  const popup = await page.locator('.app-color-picker-popover').boundingBox();
  assert(popup && popup.x >= 0 && popup.x + popup.width <= 360);
  await page.keyboard.press('Escape');
  await checkLayout();

  await page.setViewportSize({ width: 1366, height: 850 });
  await open('/ui/getting-started/');
  await page.locator('.install').first().getByRole('tab', { name: 'Yarn' }).click();
  await open('/grid/');
  assert.match(await page.locator('.install pre code').first().textContent(), /^yarn add @fae-suite\/grid/);
  await open('/docs/');
  const commands = page.locator('.install pre code');
  assert.match(await commands.last().textContent(), /yarn run preview --port 4398/);
  for (const manager of ['npm', 'pnpm', 'Bun', 'Yarn']) {
    await page.locator('.install').first().getByRole('tab', { name: manager, exact: true }).click();
    assert((await commands.allTextContents()).every(value => value.startsWith(manager.toLowerCase() + ' ')));
  }
  await open('/ui/link/');
  await page.locator('.docs-component a').first().click();
  await page.waitForURL('**/ui/progress-list/');
  await page.keyboard.press('Control+k');
  await page.keyboard.type('minStepsBetweenThumbs');
  await page.getByRole('dialog').getByRole('option', { name: /Range slider API.*minStepsBetweenThumbs/i }).waitFor();
  await page.keyboard.press('Enter');
  await page.waitForURL('**/ui/range-slider/#api-reference');
  await page.locator('.docs-component:not([aria-hidden])').waitFor();
  await page.waitForFunction(() => {
    const top = document.querySelector('#api-reference').getBoundingClientRect().top;
    return top >= document.querySelector('.mast').getBoundingClientRect().bottom - 1 && top < innerHeight;
  });
  assert.deepEqual(issues, []);
  console.log('Passed the suite layout, theme, workspace, installation, navigation and keyboard checks.');
} finally {
  await browser.close();
}
