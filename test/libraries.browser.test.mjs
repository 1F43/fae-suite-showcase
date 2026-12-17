/** Checks shared library interactions in a browser, including dialog focus restoration and scroll thumb dragging. */

import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';

const origin = 'http://libraries.test';
let browser;
let files;

before(async () => {
  const workingDir = resolve(import.meta.dirname, '..');
  const scratch = resolve(workingDir, '.cache');
  await mkdir(scratch, { recursive: true });
  process.env.TEMP = process.env.TMP = process.env.TMPDIR = scratch;
  ({ outputFiles: files } = await build({
    stdin: {
      resolveDir: workingDir,
      contents: `
        export { routePages } from '@fae-suite/docs/reader';
        export { createBreadcrumbs } from '@fae-suite/ui/breadcrumbs';
        import '@fae-suite/ui/breadcrumbs.css';
        export { openModal, hasOpenDialogs } from '@fae-suite/core/dialog';
        export { attachOverlayScope, containsOverlay, overlayHost } from '@fae-suite/core/overlay';
        export { attachScrollArea } from '@fae-suite/core/scroll';
        import '@fae-suite/core/scroll.css';`,
    },
    bundle: true,
    format: 'esm',
    loader: { '.woff2': 'dataurl' },
    outdir: scratch,
    write: false,
  }));
  browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
    args: ['--disable-breakpad', '--disable-crash-reporter', '--disable-gpu-shader-disk-cache'],
  });
});

after(async () => { await browser?.close(); });

async function openFixture(t, html, pages = {}) {
  const page = await browser.newPage({ baseURL: origin });
  t.after(() => page.close());
  page.setDefaultTimeout(5000);
  for (const [path, body] of Object.entries({ '/': html, ...pages })) {
    await page.route(origin + path, route => route.fulfill({
      contentType: 'text/html', body: '<!doctype html>' + body,
    }));
  }
  await page.route(origin + '/fixture.js', route => route.fulfill({
    contentType: 'text/javascript', body: files.find(file => file.path.endsWith('.js')).text,
  }));
  await page.goto('/');
  return page;
}

test('nested Core dialogs close in order and restore focus to each opener', async t => {
  const page = await openFixture(t, `
    <button id="open">Open</button>
    <dialog id="outer"><button id="details">Details</button>
      <dialog id="inner"><button id="first">First</button><button id="last">Last</button></dialog>
    </dialog>`);
  await page.evaluate(async () => {
    const { openModal, hasOpenDialogs } = await import('/fixture.js');
    const outer = document.querySelector('#outer');
    const inner = document.querySelector('#inner');
    const details = document.querySelector('#details');
    const first = document.querySelector('#first');
    document.querySelector('#open').onclick = () => {
      const close = openModal(outer, () => ({ initialFocus: details, closeOnEscape: true, onClose: close }));
    };
    details.onclick = () => {
      const close = openModal(inner, () => ({ initialFocus: first, closeOnEscape: true, onClose: close }));
    };
    window.hasOpenDialogs = hasOpenDialogs;
  });
  const focused = () => page.evaluate(() => document.activeElement.id);
  await page.locator('#open').click();
  assert.equal(await focused(), 'details');
  await page.locator('#details').click();
  assert.equal(await focused(), 'first');
  await page.keyboard.press('Tab');
  assert.equal(await focused(), 'last');

  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('#inner').open);
  assert.equal(await focused(), 'details');
  assert.equal(await page.evaluate(() => window.hasOpenDialogs()), true);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('#outer').open);
  assert.equal(await focused(), 'open');
  assert.equal(await page.evaluate(() => window.hasOpenDialogs()), false);
});

test('dragging a Core scroll thumb moves the viewport and disposal ends the drag', async t => {
  const page = await openFixture(t, `
    <div id="frame" data-scroll-visibility="auto" style="position:relative;width:160px">
      <div id="viewport" style="height:120px;overflow:auto"><div style="height:360px"></div></div>
    </div>`);
  await page.addStyleTag({ content: files.find(file => file.path.endsWith('.css')).text });
  await page.evaluate(async () => {
    const { attachScrollArea } = await import('/fixture.js');
    window.detachScroll = attachScrollArea(document.querySelector('#frame'), document.querySelector('#viewport'), {
      axis: 'y', visibility: 'always',
    });
  });
  const viewport = page.locator('#viewport');
  const thumb = page.locator('[data-scroll-thumb]');
  const bounds = await thumb.boundingBox();
  assert.ok(bounds?.width > 0);
  assert.equal(bounds.height, 40);
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 40);
  assert.equal(await viewport.evaluate(element => element.scrollTop), 120);

  await page.evaluate(() => window.detachScroll());
  await page.mouse.move(x, y + 70);
  await page.mouse.up();
  assert.equal(await viewport.evaluate(element => element.scrollTop), 120);
  assert.equal(await thumb.count(), 0);
  assert.equal(await page.locator('#frame').getAttribute('data-scroll-visibility'), 'auto');
});

test('nested Core portals follow the current owner and stop syncing after disposal', async t => {
  const page = await openFixture(t, `
    <section id="first"><button id="first-anchor">First</button></section>
    <section id="next"><button id="next-anchor">Next</button></section>
    <div id="outer-portal"><button id="nested-anchor">Open nested overlay</button></div>
    <div id="inner-portal"><button id="action">Action</button></div>`);
  const state = await page.evaluate(async () => {
    const { attachOverlayScope, containsOverlay } = await import('/fixture.js');
    const first = document.querySelector('#first');
    const next = document.querySelector('#next');
    const outer = document.querySelector('#outer-portal');
    const inner = document.querySelector('#inner-portal');
    const action = document.querySelector('#action');
    const variable = '--fixture-tone';
    first.style.setProperty(variable, 'first');
    next.style.setProperty(variable, 'next');
    const oldOwner = attachOverlayScope(document.querySelector('#first-anchor'), outer);
    const releaseInner = attachOverlayScope(document.querySelector('#nested-anchor'), inner);
    window.overlayState = () => [containsOverlay(first, action), containsOverlay(next, action), inner.style.getPropertyValue(variable)];
    window.moveOverlay = () => {
      window.releaseOuter = attachOverlayScope(document.querySelector('#next-anchor'), outer);
      oldOwner();
    };
    window.releaseInner = releaseInner;
    return window.overlayState();
  });
  assert.deepEqual(state, [true, false, 'first']);
  await page.locator('#first').evaluate(owner => owner.style.setProperty('--fixture-tone', 'updated'));
  await page.waitForFunction(() => window.overlayState()[2] === 'updated');

  await page.evaluate(() => window.moveOverlay());
  await page.waitForFunction(() => window.overlayState()[2] === 'next');
  assert.deepEqual(await page.evaluate(() => window.overlayState()), [false, true, 'next']);
  await page.evaluate(() => {
    window.releaseOuter();
    document.querySelector('#next').style.setProperty('--fixture-tone', 'released');
  });
  assert.deepEqual(await page.evaluate(() => window.overlayState()), [false, false, 'next']);
  await page.evaluate(() => window.releaseInner());
});

test('Core hosts overlays inside native modal boundaries across a shadow slot', async t => {
  const page = await openFixture(t, `
    <div id="host"><div slot="actions" id="actions"><button id="anchor">Options</button></div></div>
    <button id="outside">Outside</button>`);
  assert.deepEqual(await page.evaluate(async () => {
    const { overlayHost } = await import('/fixture.js');
    const root = document.querySelector('#host').attachShadow({ mode: 'open' });
    root.innerHTML = '<dialog><slot name="actions"></slot><button id="inside">Inside</button></dialog>';
    const modal = root.querySelector('dialog');
    const anchor = document.querySelector('#anchor');
    modal.showModal();
    const hosts = [overlayHost(anchor).id, overlayHost(root.querySelector('#inside')) === modal,
      overlayHost(document.querySelector('#outside')) === document.body];
    modal.close();
    return [...hosts, overlayHost(anchor) === document.body];
  }), ['actions', true, true, true]);
});

test('Docs stays at the bottom after Back and breadcrumb measurement', async t => {
  const page = await openFixture(t, '<header></header><main></main><a href="/next">Continue</a>', {
    '/next': '<main>Next page</main>',
  });
  await page.addStyleTag({ content: files.find(file => file.path.endsWith('.css')).text });
  await page.evaluate(async () => {
    const { createBreadcrumbs, routePages } = await import('/fixture.js');
    const host = document.querySelector('header');
    const main = document.querySelector('main');
    const content = '<p>Article text</p>'.repeat(80);
    let trail;
    function render(next) {
      trail?.dispose();
      main.innerHTML = next ? 'Next page' : content;
      trail = createBreadcrumbs(host, { items: [{ label: 'Docs' }, { label: next ? 'Next' : 'Article' }] });
    }
    render(false);
    routePages(['/', '/next'], doc => render(doc.querySelector('main').textContent === 'Next page'));
    await document.fonts.ready;
    window.scrollTo(0, document.documentElement.scrollHeight);
    document.querySelector('a').click();
  });
  await page.getByText('Next page', { exact: true }).waitFor();
  await page.goBack();
  await page.locator('main p').first().waitFor();
  const gap = await page.evaluate(async () => {
    for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
    return document.documentElement.scrollHeight - innerHeight - scrollY;
  });
  assert.ok(Math.abs(gap) <= 1, `Restored ${gap}px above the bottom`);
});

test('Docs keeps the latest page when an older response finishes and restores scroll on Back', async t => {
  const page = await openFixture(t, `
    <nav><a href="/slow">Slow page</a> <a href="/current">Current page</a></nav>
    <main style="min-height:200vh"><h1>Start</h1></main>`, {
    '/current': '<h1>Current</h1>',
  });
  await page.evaluate(async () => {
    const { routePages } = await import('/fixture.js');
    const fetchPage = window.fetch;
    window.fetch = (path, options) => {
      if (path !== '/slow') return fetchPage(path, options);
      return Promise.resolve({ ok: true, url: new URL(path, location.href).href, text: () => {
        const body = Promise.withResolvers();
        window.slowPage = { signal: options.signal, resolve: body.resolve };
        return body.promise;
      } });
    };
    routePages(['/', '/slow', '/current'], doc => {
      document.querySelector('main h1').textContent = doc.querySelector('h1').textContent;
    });
  });
  const historyLength = await page.evaluate(() => history.length);
  await page.getByRole('link', { name: 'Slow page' }).click();
  await page.waitForFunction(() => window.slowPage);
  await page.evaluate(() => window.scrollTo(0, 240));
  await page.getByRole('link', { name: 'Current page' }).evaluate(link => link.click());
  await page.getByRole('heading', { name: 'Current', exact: true }).waitFor();
  assert.equal(await page.evaluate(() => scrollY), 0);
  assert.equal(await page.evaluate(async () => {
    window.slowPage.resolve('<h1>Slow</h1>');
    await Promise.resolve();
    return window.slowPage.signal.aborted;
  }), true);
  assert.equal(await page.locator('main h1').textContent(), 'Current');
  assert.equal(new URL(page.url()).pathname, '/current');
  assert.equal(await page.evaluate(() => history.length), historyLength + 1);

  await page.evaluate(() => history.back());
  await page.getByRole('heading', { name: 'Start', exact: true }).waitFor();
  assert.equal(new URL(page.url()).pathname, '/');
  assert.equal(await page.evaluate(() => scrollY), 240);
});
