/** Mounts the selected preview and manages its host. */

import { createLiveDocsCodeBlock, createDocsPreview, docsFramework, frameworkGroups, frameworkKeys, observeDocsTheme } from '@fae-suite/docs/example';
import { viewGroups } from '../../src/source/views';
import { createLink } from '@fae-suite/ui/dom';
import './preview.css';
import typescript from '../components/typescript.ts?raw';
import react from '../components/react.tsx?raw';
import vue from '../components/vue.ts?raw';
import angular from '../components/angular.ts?raw';
import element from '../components/element.ts?raw';
import shared from '../components/shared.ts?raw';
import { updatePreview } from '../previewSettings';
import { dockOptions } from './options';
import { exampleSource, configuredAdapter, type ExampleKey } from './source';
import { mountInline } from './inline';
import { setDemoTheme } from '../ui';

const frameworks = {
  typescript: { name: 'typescript.ts', code: typescript },
  react: { name: 'react.tsx', code: react },
  vue: { name: 'vue.ts', code: vue },
  angular: { name: 'angular.ts', code: angular },
  element: { name: 'element.ts', code: element },
};

export function mount(host: HTMLElement) {
  const key = host.dataset.example as ExampleKey | 'quick-start';
  const preview = createDocsPreview(host);
  const figure = preview.stage;
  figure.classList.add('docking-preview-shell');
  const viewport = document.createElement('div');
  viewport.className = 'docking-preview-viewport';
  const settings = dockOptions(preview.props, key);
  if (key !== 'quick-start') {
    viewport.classList.add('example-dock-host');
    figure.append(viewport);
    const render = () => mountInline(viewport, key, settings());
    let unmount = render();
    const unsubscribe = preview.props.subscribe(() => {
      unmount();
      viewport.replaceChildren();
      unmount = render();
    });
    const stop = createLiveDocsCodeBlock(host, preview,
      () => ({ fileGroups: viewGroups(exampleSource(key, settings()), 'example') }), 'example.ts');
    return () => { unsubscribe(); unmount(); stop(); };
  }
  const toolbar = document.createElement('div');
  toolbar.className = 'docs-preview-toolbar';
  const status = document.createElement('p');
  status.className = 'docking-preview-status';
  status.setAttribute('role', 'status');
  const frame = document.createElement('iframe');
  frame.title = 'Framework quick starts';
  frame.className = 'docking-preview';
  const url = new URL('/components.html', location.origin);
  const requested = new URLSearchParams(location.search).get('framework');
  const initial = frameworkKeys.find(value => value === requested) ?? docsFramework();
  url.searchParams.set('framework', initial);
  const sync = () => updatePreview(frame, settings());
  sync();
  const unsubscribe = preview.props.subscribe(sync);
  const linkSettings = {
    label: 'Open full-size demo',
    underline: 'hover' as const,
  };
  const fullSize = createLink(toolbar, { ...linkSettings, href: url.href });
  const mode = () => document.documentElement.classList.contains('light-theme') ? 'light' : 'default';
  const setTheme = () => {
    const root = frame.contentDocument?.documentElement;
    if (!root?.classList.contains('dock-theme')) return;
    setDemoTheme(root, mode());
    root.style.setProperty('--accent-color', document.documentElement.style.getPropertyValue('--accent-color'));
    root.style.setProperty('--font-size', document.documentElement.style.getPropertyValue('--font-size'));
  };
  const navigate = () => {
    const frameUrl = new URL(url);
    frameUrl.searchParams.set('embed', '1');
    frameUrl.searchParams.set('theme', mode());
    fullSize.update({ ...linkSettings, href: frameUrl.href });
    status.textContent = 'Loading interactive demo…';
    status.hidden = false;
    delete frame.dataset.ready;
    frame.setAttribute('aria-busy', 'true');
    frame.src = frameUrl.href;
  };
  const loaded = () => {
    const page = frame.contentDocument;
    if (page?.URL === 'about:blank') return;
    frame.removeAttribute('aria-busy');
    if (!page?.body?.classList.contains('catalog-embed')) {
      status.textContent = 'The interactive demo could not load.';
      return;
    }
    setTheme();
    frame.dataset.ready = '';
    status.hidden = true;
  };
  const dispose = createLiveDocsCodeBlock(host, preview, () => {
    const options = settings();
    return {
      defaultGroup: initial,
      fileGroups: frameworkGroups(value => ({
        files: [
          { name: frameworks[value].name, code: configuredAdapter(frameworks[value].code, options) },
          { name: 'shared.ts', code: shared },
          { name: 'main.ts', code: `import '@fae-suite/docking/browser.css';
import { mount } from './${value}';

const host = document.querySelector<HTMLElement>('#workspace')!;
const workspace = mount(host, dock => dock.activate('Editor'));
export async function dispose() {
  const stop = await workspace;
  stop();
}
` },
          { name: 'index.html', code: '<div id="workspace" style="height:65vh"></div>\n' +
            (value === 'angular' ? '' : '<script type="module" src="./main.ts"></script>\n') },
        ],
      })),
      onGroupChange(value) {
        url.searchParams.set('framework', value);
        navigate();
      },
    };
  }, value => frameworks[value].name);
  frame.addEventListener('load', loaded);
  navigate();
  viewport.append(status, frame);
  figure.append(toolbar, viewport);
  const stop = observeDocsTheme(setTheme);
  return () => {
    stop();
    unsubscribe();
    frame.removeEventListener('load', loaded);
    fullSize.dispose();
    dispose();
  };
}
