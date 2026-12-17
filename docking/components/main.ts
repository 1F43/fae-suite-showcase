/** Starts the showcase, attaches navigation, and mounts views for the current route. */

import '@fae-suite/docking/browser.css';
import '../playground.css';
import './examples.css';
import { defaultDockAppearance } from '@fae-suite/docking';
import { connectPreview, previewSettings } from '../previewSettings';
import type { MountExample } from './shared';
import '../catalog.css';
import { demoCombo, prepareExample } from '../ui';

const modules = {
  typescript: () => import('./typescript'),
  element: () => import('./element'),
  react: () => import('./react'),
  vue: () => import('./vue'),
  angular: () => import('./angular'),
} satisfies Record<string, () => Promise<{ mount: MountExample }>>;
const requested = new URLSearchParams(location.search).get('framework') ?? 'typescript';
const name = Object.hasOwn(modules, requested) ? requested as keyof typeof modules : 'typescript';
const embedded = prepareExample('frameworks/?framework=' + name);
const host = document.querySelector<HTMLElement>('#example')!;
const status = document.querySelector<HTMLElement>('#example-status')!;
const external = previewSettings();
if (external) document.querySelector('.example-options')?.remove();
let setPosition: ((value: string) => void) | undefined;
const tabPosition = external ? undefined : demoCombo(document.querySelector('#position')!, {
  ariaLabel: 'Tab position', value: 'top',
  options: [{ label: 'Top', value: 'top' }, { label: 'Bottom', value: 'bottom' }],
  onChange: value => setPosition?.(value),
});
let stopPreview: (() => void) | undefined,
  dispose: (() => void) | undefined,
  disposed = false;
async function show() {
  const container = document.createElement('div');
  container.style.height = '100%';
  host.replaceChildren(container);
  status.textContent = 'Loading workspace…';
  try {
    const example = await modules[name]();
    if (disposed) return;
    const release = await example.mount(container, (dock) => {
      if (disposed) return;
      setPosition = value => dock.setOptions({ tabPosition: value === 'bottom' ? 'bottom' : 'top' });
      stopPreview?.();
      stopPreview = connectPreview(() => dock, defaultDockAppearance);
      status.textContent = '';
    }, previewSettings());
    if (!disposed) dispose = release;
    else release();
  } catch (error) {
    if (!disposed) status.textContent = 'Could not open this example: ' + String(error);
  }
}
if (embedded) void show();
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    disposed = true;
    stopPreview?.();
    tabPosition?.dispose();
    dispose?.();
  });
