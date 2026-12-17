/** Shows samples configured with stage, refresh, and cleanups. */

import { readMotionScale } from '@fae-suite/core/motion';
import { observeChartMotion } from '@fae-suite/charts-core';

export function sampleInputs(stage: HTMLElement, refresh: () => void) {
  const cleanups: (() => void)[] = [];
  function playback(apply: (running: boolean) => void) {
    let running = readMotionScale(stage) > 0;
    apply(running);
    cleanups.push(observeChartMotion(stage, () => {
      const next = readMotionScale(stage) > 0;
      if (running === next) return;
      apply(running = next);
      refresh();
    }));
  }
  function play(interval: number, update: (seconds: number) => void) {
    let visible = false, running = false, elapsed = 0;
    let frame = 0, previous = 0, pending = 0;
    function step(now: number) {
      const delta = Math.min(interval * 2, Math.max(0, now - previous));
      previous = now;
      elapsed += delta;
      pending += delta;
      if (pending >= interval) {
        pending %= interval;
        update(elapsed / 1000);
      }
      if (running && visible && !document.hidden) frame = requestAnimationFrame(step);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (!running || !visible || document.hidden) return;
      previous = performance.now();
      frame = requestAnimationFrame(step);
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(stage);
    document.addEventListener('visibilitychange', sync);
    playback(value => { running = value; sync(); });
    cleanups.push(() => {
      document.removeEventListener('visibilitychange', sync);
      observer.disconnect();
      running = false;
      cancelAnimationFrame(frame);
    });
  }
  return {
    playback, play,
    dispose() { cleanups.forEach(dispose => dispose()); },
  };
}
