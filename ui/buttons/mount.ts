/** Shows how to configure mount with toggle. */

import type { IconButtonSettings, IconToggleButtonSettings } from '@fae-suite/ui';
import { createGallery, customIcon, type Options } from './model';

type Factory<T> = (host: HTMLElement, initial: T) => { update(next: T): void; dispose(): void };

export function mountGallery(host: HTMLElement, action: Factory<IconButtonSettings>,
  toggle: Factory<IconToggleButtonSettings>, options?: Options) {
  const gallery = document.createElement('div');
  gallery.className = 'button-gallery';
  host.append(gallery);
  const read = createGallery(customIcon, refresh);
  const initial = read(options);
  function group<T>(title: string, items: { label: string; buttons: T[] }[], create: Factory<T>) {
    const section = document.createElement('section');
    const heading = document.createElement('h2');
    heading.textContent = title;
    section.append(heading);
    gallery.append(section);
    const controls = items.map(({ label, buttons }) => {
      const sample = document.createElement('div');
      sample.className = 'button-sample';
      section.append(sample);
      const pair = document.createElement('div');
      pair.className = 'button-pair';
      sample.append(pair);
      const controls = buttons.map(settings => create(pair, settings));
      const caption = document.createElement('span');
      caption.textContent = label;
      sample.append(caption);
      return {
        update(next: typeof items[number]) {
          caption.textContent = next.label;
          while (controls.length > next.buttons.length) controls.pop()!.dispose();
          next.buttons.forEach((settings, i) => {
            if (controls[i]) controls[i].update(settings);
            else controls.push(create(pair, settings));
          });
        },
        dispose() { controls.forEach(button => button.dispose()); },
      };
    });
    return {
      update(next: typeof items) {
        controls.forEach((pair, i) => pair.update(next[i]));
      },
      dispose() { controls.forEach(pair => pair.dispose()); },
    };
  }
  const actions = group('Actions', initial.actions, action);
  const toggles = group('Toggles', initial.toggles, toggle);
  const output = document.createElement('output');
  output.textContent = initial.message;
  gallery.append(output);
  function refresh() {
    const next = read(options);
    actions.update(next.actions);
    toggles.update(next.toggles);
    output.textContent = next.message;
  }
  const stop = options?.subscribe(refresh);
  return () => { stop?.(); actions.dispose(); toggles.dispose(); gallery.remove(); };
}
