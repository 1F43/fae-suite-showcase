/** Defines title and active group for reader. */

import { startReader, routePages, createStaticSearchProvider } from '@fae-suite/docs/reader';
import type { Previews } from './previews';
import { managers } from './install';
import { createIcon } from '@fae-suite/ui/icon';

const key = 'docs:manager';
const blocks = new Set<() => void>();
let preferred: string = managers[0].name;

function selectManager(name: string | null) {
  const current = managers.find(item => item.name === name) ?? managers[0];
  if (preferred === current.name) return;
  preferred = current.name;
  for (const refresh of blocks) refresh();
}

function restoreManager() {
  try { selectManager(localStorage.getItem(key)); } catch {}
}
restoreManager();
window.addEventListener('storage', event => {
  if (event.key === key || event.key === null) restoreManager();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) restoreManager();
});

function installer(host: HTMLElement) {
  let active = true;
  let dispose: (() => void) | undefined;
  void import('@fae-suite/docs/code-block').then(({ createDocsCodeBlock }) => {
    if (active && host.isConnected) dispose = mountInstaller(host, createDocsCodeBlock);
  }).catch(error => console.error(error));
  return () => { active = false; dispose?.(); };
}

function mountInstaller(host: HTMLElement, createDocsCodeBlock: typeof import('@fae-suite/docs/code-block').createDocsCodeBlock) {
  const help = document.createElement('p');
  help.className = 'install-help';
  const commands = Array.from(host.querySelectorAll('dd code'), code => code.textContent!);
  const fileGroups = managers.map(({ name }, i) => ({
    label: name, value: name, files: [{ name: 'Terminal', language: 'bash', code: commands[i] }],
  }));
  const options = () => {
    const manager = managers.find(item => item.name === preferred)!;
    help.textContent = 'Use ' + preferred + ' for projects with ' + manager.lockfile + '.';
    return {
      title: '', groupLabel: 'Package manager', frame: 'terminal' as const, fileGroups, wrap: true, lineNumbers: false,
      activeGroup: preferred,
      onGroupChange(value: string) {
        selectManager(value);
        try { localStorage.setItem(key, preferred); } catch {}
      },
    };
  };
  host.replaceChildren();
  const block = createDocsCodeBlock(host, options());
  if (host.dataset.packages) host.append(help);
  const refresh = () => block.update(options());
  blocks.add(refresh);
  return () => { blocks.delete(refresh); block.dispose(); };
}

function mountExample(host: HTMLElement, id: string, previews: Previews) {
  const key = host.dataset.example!;
  if (key === 'install') return installer(host);
  const load = previews[key];
  let cleanup: void | (() => void);
  const controller = new AbortController();
  host.setAttribute('aria-busy', 'true');
  const fallback = host.querySelector('.reference-fallback');
  if (!fallback) host.textContent = 'Loading example…';
  async function start() {
    try {
      const exampleId = host.dataset.componentId ?? id;
      const module = await load(exampleId);
      if (controller.signal.aborted) return;
      host.replaceChildren();
      cleanup = module.mount(host, exampleId);
      if (location.hash && !window.scrollY)
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } catch (error) {
      if (!controller.signal.aborted) {
        console.error(error);
        const message = document.createElement('p');
        message.setAttribute('role', 'alert');
        message.textContent = 'The example could not load. Refresh to try again.';
        host.replaceChildren(message);
        if (fallback) host.append(fallback);
      }
    } finally { host.removeAttribute('aria-busy'); }
  }
  void start();
  return () => { controller.abort(); cleanup?.(); };
}

function mount(host: HTMLElement, id: string, previews: Previews) {
  if (host.dataset.example === 'install' || !('IntersectionObserver' in window)) return mountExample(host, id, previews);
  let dispose: void | (() => void);
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    if (host.isConnected) dispose = mountExample(host, id, previews);
  }, { rootMargin: '300px' });
  observer.observe(host);
  return () => { observer.disconnect(); dispose?.(); };
}

export function startManual(base: string, previews: Previews) {
  const search = createStaticSearchProvider(base + 'assets/search.json');
  const reader = startReader({ search, mount: (host, id) => mount(host, id, previews) });
  const back = reader.root.querySelector<HTMLAnchorElement>('.suite-back');
  if (back) {
    createIcon(back, { name: 'ChevronLeftIcon' });
    back.prepend(back.lastElementChild!);
    back.setAttribute('aria-label', 'Back to suite');
  }
  const routes = [...reader.root.querySelectorAll<HTMLAnchorElement>('.docs-navigation a[href]')].map(a => a.pathname);
  routePages(routes, doc => {
    document.title = doc.title;
    document.querySelector<HTMLMetaElement>('meta[name=description]')!.content =
      doc.querySelector<HTMLMetaElement>('meta[name=description]')!.content;
    reader.renderPage(doc, JSON.parse(doc.getElementById('docs-state')!.textContent!));
  });
}
