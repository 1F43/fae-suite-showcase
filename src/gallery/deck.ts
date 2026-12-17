/** Manages pointer gestures and focus entry for deck. */

import { createCard, createTabSelector } from '@fae-suite/ui';
import { whileVisible } from '../live';
import { palette } from './controls';
import { mount as release } from './release';

const verification = () => import('./verification');
const workspace = () => import('./workspace');

function deferred(host: HTMLElement, load: typeof workspace) {
  let disposed = false;
  let stop: (() => void) | undefined;
  void load().then(module => {
    if (!disposed) stop = module.mount(host);
  }).catch(error => {
    if (!disposed) host.textContent = 'The live example could not load.';
    console.error(error);
  });
  return () => { disposed = true; stop?.(); };
}

const demos = [
  { label: 'Color', mount: palette },
  { label: 'Tabs', load: workspace },
  { label: 'Code', load: verification },
  { label: 'Dates', mount: release },
];

export function mount(host: HTMLElement) {
  host.innerHTML = '<div class="deck"></div><div class="deck-selector"></div>';
  const deck = host.querySelector('.deck')!;
  let current = 0;
  let engaged = false;
  const cards = demos.map(({ mount, load, label }, index) => {
    const layer = deck.appendChild(document.createElement('div'));
    layer.className = 'deck-layer';
    const content = document.createElement('div');
    let card: ReturnType<typeof createCard> | undefined;
    let stop: (() => void) | undefined;

    function showContent() {
      if (!card || stop || layer.hidden) return;
      if (mount) stop = mount(content);
      else if (getComputedStyle(layer).visibility !== 'hidden') stop = deferred(content, load);
    }
    return {
      showContent,
      show() {
        const offset = (index - current + demos.length) % demos.length;
        layer.hidden = offset === 2;
        if (layer.hidden) return;
        const front = offset === 0;
        layer.dataset.position = front ? 'front' : offset === 1 ? 'right' : 'left';
        content.inert = !front;
        const settings = { content, label: 'Show ' + label, elevation: front ? 'floating' as const : 'raised' as const,
          onActivate: front ? undefined : () => select(index) };
        if (card) card.update(settings);
        else card = createCard(layer, settings);
        showContent();
      },
      dispose() { stop?.(); card?.dispose(); },
    };
  });
  function select(index: number) {
    current = index;
    cards.forEach(card => card.show());
    tabs.update(settings());
  }
  const settings = () => ({
    ariaLabel: 'UI examples', options: demos.map(({ label }) => ({ label, value: label })),
    value: demos[current].label,
    onChange(value: string) { select(demos.findIndex(demo => demo.label === value)); },
  });
  const selector = host.querySelector<HTMLElement>('.deck-selector')!;
  const tabs = createTabSelector(selector, settings());
  const prepare = () => { void Promise.all([workspace(), verification()]).catch(() => {}); };
  selector.addEventListener('pointerenter', prepare, { once: true });
  selector.addEventListener('focusin', prepare, { once: true });
  cards.forEach(card => card.show());
  const resize = new ResizeObserver(() => cards.forEach(card => card.showContent()));
  resize.observe(deck);
  const engage = () => { engaged = true; };
  host.addEventListener('pointerdown', engage);
  host.addEventListener('focusin', engage);
  const stop = whileVisible(host, () => {
    const timer = window.setInterval(() => {
      if (!engaged && !host.matches(':hover')) select((current + 1) % cards.length);
    }, 5200);
    return () => clearInterval(timer);
  });
  return () => {
    stop();
    resize.disconnect();
    host.removeEventListener('pointerdown', engage);
    host.removeEventListener('focusin', engage);
    selector.removeEventListener('pointerenter', prepare);
    selector.removeEventListener('focusin', prepare);
    tabs.dispose();
    cards.forEach(card => card.dispose());
  };
}
