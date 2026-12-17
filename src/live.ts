/** Runs preview updates while the host is visible and stops the stream when it is detached. */

import { readMotionScale } from '@fae-suite/core/motion';

export function whileVisible(host: HTMLElement, start: () => () => void, manual = false) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let stop: (() => void) | undefined;
  let visible = false;
  function sync() {
    if (visible && !document.hidden && (manual || readMotionScale(host))) {
      stop ??= start();
    } else {
      stop?.();
      stop = undefined;
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(host);
  document.addEventListener('visibilitychange', sync);
  preference.addEventListener('change', sync);
  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', sync);
    preference.removeEventListener('change', sync);
    stop?.();
  };
}

export function stream(host: HTMLElement, ms: number, update: (elapsed: number) => void, manual = false) {
  return whileVisible(host, () => {
    let last = performance.now(), frame = 0;
    function draw(now: number) {
      if (now > last && now - last >= ms - 1) {
        update(Math.min(100, now - last));
        last = now;
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, manual);
}
