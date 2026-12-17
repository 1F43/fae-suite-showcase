/** Assembles the suite landing page and wires navigation to the library catalogs. */

import { createNavigationMenu } from '@fae-suite/ui/navigation-menu';
import { createCard } from '@fae-suite/ui/card';
import { createLink } from '@fae-suite/ui/link';
import { createIcon } from '@fae-suite/ui/icon';
import type { IconName } from '@fae-suite/ui';
import { createMenu } from '@fae-suite/ui/menu';
import { createSpinner } from '@fae-suite/ui/spinner';
import { createActionButton } from '@fae-suite/ui/action-button';
import { createHintMessage } from '@fae-suite/ui/hint-message';
import { ids, navigation, manual, type Product } from './navigation';
import { mount as mountSample } from './samples';

function gettingStarted(host: HTMLElement) {
  host.replaceChildren();
  return createMenu(host, {
    label: 'Get started', align: 'start', className: 'get-started',
    items: ids.map(id => {
      const icon = host.ownerDocument.createElement('img');
      icon.className = 'menu-mark';
      icon.loading = 'lazy';
      icon.src = import.meta.env.BASE_URL + 'assets/' + id + '.svg';
      icon.alt = '';
      return { icon, label: navigation[id].name, action: () => location.assign(manual(id, navigation[id].start)) };
    }),
  });
}

export function renderSite() {
  const menu = document.querySelector<HTMLElement>('.libraries')!;
  menu.replaceChildren();
  const disposals: (() => void)[] = [createNavigationMenu(menu, {
    ariaLabel: 'Libraries',
    groups: ids.map(id => {
      const product = navigation[id];
      const links = [{ label: 'Documentation', href: manual(id) }];
      if ('playground' in product) links.push({ label: 'Playground', href: manual(id, product.playground) });
      return { label: product.name, href: import.meta.env.BASE_URL + 'products/' + id + '/', current: document.body.dataset.product === id, links };
    }),
  }).dispose];
  const startButton = document.querySelector<HTMLElement>('#start');
  if (startButton) disposals.push(gettingStarted(startButton).dispose);
  for (const fallback of document.querySelectorAll<HTMLAnchorElement>('header .brand a, main a:not(.guide), footer a')) {
    const host = fallback.parentElement!;
    const href = fallback.getAttribute('href')!;
    const label = fallback.textContent!;
    const current = fallback.hasAttribute('aria-current') ? 'page' : undefined;
    fallback.remove();
    const control = host.hasAttribute('data-action')
      ? createActionButton(host, { kind: 'standard', content: label, label: host.dataset.action, onClick: () => location.assign(href) })
      : createLink(host, { href, label, current, variant: 'quiet', underline: 'hover' });
    disposals.push(control.dispose);
  }
  for (const host of document.querySelectorAll<HTMLElement>('[data-glyph]'))
    disposals.push(createIcon(host, { name: host.dataset.glyph as IconName }).dispose);

  for (const host of document.querySelectorAll<HTMLElement>('[data-guide-card]')) {
    const fallback = host.querySelector('a')!;
    const content = document.createElement('div');
    content.className = fallback.className;
    content.append(...fallback.childNodes);
    const label = content.querySelector('strong')!.textContent!;
    const description = content.querySelector('p')!;
    description.id = 'guide-summary-' + Array.from(host.parentElement!.children).indexOf(host);
    host.replaceChildren();
    const card = createCard(host, { content, href: fallback.href, label });
    host.querySelector('a')?.setAttribute('aria-describedby', description.id);
    disposals.push(card.dispose);
  }

  for (const host of document.querySelectorAll<HTMLElement>('[data-card]')) {
    const content = host.firstElementChild!;
    disposals.push(createCard(host, { content }).dispose);
  }

  let disposed = false;
  const hero = document.querySelector<HTMLElement>('.welcome');
  const intro = hero && import('./hero').then(({ mountHero }) => {
    if (!disposed) return new Promise<void>(resolve => disposals.push(mountHero(hero, resolve)));
  }).catch(error => console.error(error));
  async function loadDemo(host: HTMLElement) {
    const id = host.dataset.demo!;
    if (host.hasAttribute('data-additional-demo')) {
      const { mountSupplement } = await import('./overview-examples');
      return () => mountSupplement(host, id as Exclude<Product, 'ui'>);
    }
    if (host.closest('[data-gallery]')) {
      if (id === 'ui') return (await import('./gallery/deck')).mount.bind(undefined, host);
      if (id === 'charts') {
        const [{ mount }] = await Promise.all([import('./energy'), intro]);
        return () => mount(host);
      }
      if (id === 'docking') return (await import('./example-workspace')).mount.bind(undefined, host);
      if (id === 'docs') return (await import('./guide-preview')).mount.bind(undefined, host);
    }
    return () => mountSample(host, id as Product);
  }

  async function start(host: HTMLElement) {
    const loader = createSpinner(host, { label: 'Loading example' });
    host.setAttribute('aria-busy', 'true');
    try {
      const run = await loadDemo(host);
      if (disposed) return;
      const stop = await run();
      if (disposed) stop();
      else disposals.push(stop);
    } catch (error) {
      if (disposed) return;
      console.error(error);
      host.replaceChildren();
      const message = host.appendChild(document.createElement('div'));
      message.className = 'demo-error';
      disposals.push(createHintMessage(message, { tone: 'error', content: 'The live example could not load.' }).dispose);
      disposals.push(createActionButton(message, {
        kind: 'standard', content: 'Reload page', onClick: () => location.reload(),
      }).dispose);
    } finally {
      loader.dispose();
      host.removeAttribute('aria-busy');
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < .15 || disposed) continue;
      observer.unobserve(entry.target);
      void start(entry.target as HTMLElement);
    }
  }, { threshold: .15 });
  for (const host of document.querySelectorAll<HTMLElement>('[data-demo]')) observer.observe(host);
  return () => {
    disposed = true;
    observer.disconnect();
    for (const dispose of disposals.reverse()) dispose();
  };
}
