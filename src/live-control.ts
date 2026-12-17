/** Builds the live preview control for starting and stopping updates. */

import { createToggleSwitch } from '@fae-suite/ui';
import { readMotionScale } from '@fae-suite/core/motion';
import { stream } from './live';

export function liveControl(host: HTMLElement, ms: number, update: (dt: number) => void) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let cancel: (() => void) | undefined;
  const settings = () => ({ label: 'Live', checked: !!cancel, onChange: run });
  const toggle = createToggleSwitch(host.querySelector('[data-live]')!, settings());
  function run(enabled: boolean) {
    cancel?.();
    cancel = enabled ? stream(host, ms, update, true) : undefined;
    toggle.update(settings());
  }
  const sync = () => run(!!readMotionScale(host));
  sync();
  preference.addEventListener('change', sync);
  return () => { preference.removeEventListener('change', sync); cancel?.(); toggle.dispose(); };
}
