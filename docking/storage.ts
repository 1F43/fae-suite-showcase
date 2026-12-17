/** Loads and saves the demo workspace layout across visits. */

const packageName = '@fae-suite/docking';

export function demoStorageKey(kind: 'layout' | 'settings', preset: string) {
  const key = 'docking-demo:' + kind + ':' + preset;
  try {
    const storage = kind === 'layout' ? localStorage : sessionStorage;
    const [scope, product] = packageName.slice(1).split('/');
    const previous = kind === 'layout'
      ? scope + '-playground-layout-' + (preset === 'acquisition' ? 'v1' : preset)
      : scope + '-' + product + ':settings:' + preset;
    const saved = storage.getItem(previous);
    if (saved !== null) {
      if (storage.getItem(key) === null) storage.setItem(key, saved);
      storage.removeItem(previous);
    }
  } catch {
    // The demo also runs with browser storage disabled.
  }
  return key;
}
