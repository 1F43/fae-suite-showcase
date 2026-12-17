/** Manages value changes and pointer movement for hero. */

import { readSlideTiming } from '@fae-suite/core/motion';
import { createContentTransition } from '@fae-suite/ui/content-transition';

const features = ['90+ components', 'interactive charts', 'editable data grids', 'dockable panels', 'forms and dialogs'];
const namespace = 'http://www.w3.org/2000/svg';
const steps = 14;
const stride = 620 / steps;
const decimals: string[] = [];

function coordinate(value: number) {
  const tenth = Math.round(Math.abs(value) * 10);
  const digits = decimals[tenth] ??= (tenth / 10).toFixed(1);
  return value < 0 ? '-' + digits : digits;
}

function curveSegments(direction: number) {
  const dx = direction * stride;
  return Array.from({ length: steps }, (_, step) => {
    const x = (direction === 1 ? step : steps - step) * stride;
    return {
      first: ' C' + (x + dx / 3).toFixed(1) + ' ',
      second: ' ' + (x + 2 * dx / 3).toFixed(1) + ' ',
      end: ' ' + (x + dx).toFixed(1) + ' ',
    };
  });
}
const forward = curveSegments(1);
const backward = curveSegments(-1);

type Profile = { base: number; spread: number; drift: number };

function curve(samples: Profile[], fraction: number, reverse = false) {
  const direction = reverse ? -1 : 1;
  const segments = reverse ? backward : forward;
  const lift = 4 * fraction * (1 - fraction);
  function value(index: number) {
    const point = samples[index];
    return point.base + fraction * point.spread + lift * point.drift;
  }
  let index = reverse ? steps + 1 : 1;
  let before = value(index - direction);
  let y = value(index);
  let next = value(index + direction);
  let path = (reverse ? 'L620 ' : 'M0 ') + coordinate(y);
  for (const { first, second, end } of segments) {
    const after = value(index + 2 * direction);
    path += first + coordinate(y + (next - before) / 6)
      + second + coordinate(next - (after - y) / 6) + end + coordinate(next);
    before = y;
    y = next;
    next = after;
    index += direction;
  }
  return path;
}

function wing(host: HTMLElement, west: boolean) {
  const svg = host.appendChild(document.createElementNS(namespace, 'svg'));
  svg.setAttribute('viewBox', '0 0 620 400');
  svg.setAttribute('preserveAspectRatio', 'none');
  const side = west ? 'west' : 'east';
  svg.classList.add('silk', side);
  const colors = west
    ? ['--chart-warm', '--docs-accent-berry', '--accent-color', '--chart-scale-low']
    : ['--chart-scale-high', '--chart-scale-mid', '--chart-cool', '--accent-color'];
  svg.innerHTML = `<defs>
    ${colors.map((color, i) => `<linearGradient id="${side}-ink-${i}" x2=".84" y2=".55">
      <stop stop-color="var(${color})" stop-opacity=".9"/>
      <stop offset=".42" stop-color="var(${colors[(i + 1) % colors.length]})" stop-opacity=".54"/>
      <stop offset=".85" stop-color="var(${colors[(i + 2) % colors.length]})" stop-opacity=".12"/>
      <stop offset="1" stop-color="var(--accent-color)" stop-opacity="0"/>
    </linearGradient>`).join('')}
    <linearGradient id="${side}-glint">
      <stop stop-color="var(${colors[0]})"/>
      <stop offset=".28" stop-color="var(--clr-surface-a0)" stop-opacity=".2"/>
      <stop offset=".48" stop-color="var(--text-primary)" stop-opacity=".85"/>
      <stop offset=".8" stop-color="var(${colors[2]})" stop-opacity="0"/>
    </linearGradient>
  </defs>`;

  const layers = colors.map((_, i) => {
    const sheet = svg.appendChild(document.createElementNS(namespace, 'path'));
    sheet.setAttribute('fill', `url(#${side}-ink-${i})`);
    const strands = Array.from({ length: 4 }, (_, j) => {
      const line = svg.appendChild(document.createElementNS(namespace, 'path'));
      line.setAttribute('stroke', `url(#${side}-glint)`);
      line.setAttribute('fill', 'none');
      line.setAttribute('opacity', String(j === 0 ? .86 : .28 - j * .035));
      return line;
    });
    return { sheet, strands };
  });

  const sparks = Array.from({ length: 18 }, (_, i) => {
    const star = svg.appendChild(document.createElementNS(namespace, 'circle'));
    star.setAttribute('r', String(i % 6 === 0 ? 2 : .9));
    star.setAttribute('fill', i % 3 ? 'var(--text-primary)' : `var(${colors[0]})`);
    return { star, cx: star.cx.baseVal, cy: star.cy.baseVal, hidden: false };
  });

  const profiles = layers.map(() => Array.from({ length: steps + 3 }, () => ({ base: 0, spread: 0, drift: 0 })));
  return (time: number, pointerX: number, pointerY: number, strength: number, still = false) => {
    const px = (west ? pointerX : 1 - pointerX) * 1240;
    const py = pointerY * 400;
    const sway = (pointerX - .5) * strength * (west ? 1 : -1);
    const flow = west ? time : time * .89 + 3.3;
    const phase = flow + .54 * Math.sin(flow * .61) + sway;
    const bend = .48 * Math.sin(flow * .43);
    const pulse = flow * .78 + .66 * Math.sin(flow * .39) + (west ? 0 : 1.4);
    const unfurl = 1 - (.5 - .5 * Math.cos(pulse)) ** 3;
    const crest = flow * 1.19 - .84 * Math.sin(flow * .53) + .85;

    function sample(x: number, index: number) {
      const arc = x * .012 - phase + bend * Math.sin(x * .016 + flow * .47);
      const wave = Math.sin(arc);
      const current = 207 + 45 * wave + 21 * Math.sin(x * .019 - flow * .57 + bend)
        + strength * (py - 200) * .16;
      const opening = .5 + .5 * Math.cos(x * (.012 + bend * .003) - crest);
      const split = unfurl * opening * opening * (3 - 2 * opening);
      // Rotate the separation axis so the ribbons exchange partners between folds.
      const angle = flow * .46 + x * .004 + .55 * wave;
      const fork = split * 80 * Math.cos(angle);
      const twist = split * 72 * Math.sin(angle);
      const distance = (x - px) / 164;
      const pull = strength ? strength * Math.exp(-distance * distance) : 0;
      const rippleOffset = pull ? 22 * Math.sin(phase + 5 * distance) : 0;
      for (let i = 0; i < profiles.length; i++) {
        const point = profiles[i][index];
        const ripple = Math.sin(x * (.016 + i * .002) - flow * (1.3 + .13 * i) + i * 1.7);
        const branch = (i < 2 ? -fork : fork) + (i % 2 ? twist : -twist);
        const centre = current + branch + (5 * unfurl + 16 * split) * ripple + (i - 1.5) * 5;
        const fold = Math.cos(arc + i * .32 + unfurl * (i * .62 + .8 * ripple));
        point.spread = (1 - .29 * split) * (46 + (31 + 16 * unfurl) * fold);
        point.drift = (6 + 16 * split) * Math.sin(arc + i + ripple);
        const ridge = centre - point.spread * .5;
        point.base = ridge + pull * ((py - ridge) * (.54 - i * .07) + rippleOffset);
      }
    }

    function restingProfile(x: number, i: number) {
      const angle = i * .62 + (west ? 0 : 3.3);
      const base = 176 + 19 * i + 62 * Math.sin(x * .011 - angle) + 27 * Math.sin(x * .017 + angle * .68 + i * .46);
      return { base, spread: 43 + 48 * Math.cos(x * .014 - angle + .8), drift: 0 };
    }
    if (!still) {
      for (let j = 0; j < steps + 3; j++) sample((j - 1) * stride, j);
    }
    layers.forEach(({ sheet, strands }, i) => {
      const samples = still ? profiles[i].map((_, j) => restingProfile((j - 1) * stride, i)) : profiles[i];
      const top = curve(samples, 0);
      sheet.setAttribute('d', top + curve(samples, 1, true) + 'Z');
      strands.forEach((line, j) => line.setAttribute('d', j ? curve(samples, j * .15) : top));
    });
    sparks.forEach((spark, i) => {
      const x = (i * 149 + time * (12 + 4 * (i % 4))) % 620;
      // Leave room for the spark radius beyond the mask's 70% cutoff.
      const hidden = x > 620 * .7 + 4;
      if (hidden && spark.hidden) return;
      spark.hidden = hidden;
      const layer = i % layers.length;
      const index = Math.floor(x / stride);
      const a = still ? restingProfile(x, layer) : profiles[layer][index + 1];
      const b = still ? a : profiles[layer][index + 2];
      const mix = x / stride - index;
      const y = (a.base + .2 * a.spread) * (1 - mix) + (b.base + .2 * b.spread) * mix
        - 66 * Math.sin(i * 71 + time * .5);
      spark.cx.value = x;
      spark.cy.value = y;
      spark.star.setAttribute('opacity', String(.38 + .36 * Math.sin(i * 11 + time * 1.4)));
    });
  };
}

export function mountHero(hero: HTMLElement, ready: () => void) {
  const backdrop = document.querySelector<HTMLElement>('.hero-sky')!;
  const draw = [wing(backdrop, true), wing(backdrop, false)];
  const title = hero.querySelector<HTMLElement>('.headline-feature')!;
  const transition = createContentTransition(title, features, 'vertical');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const forcedColors = matchMedia('(forced-colors: active)');
  const compact = matchMedia('(max-width: 600px)');
  let timing = readSlideTiming(hero);
  const target = { x: .5, y: .5, strength: 0 };
  const pointer = { ...target };
  let visible = false, frame = 0, previous = 0, time = 0, index = 0;
  let pendingPointer = false, clientX = 0, clientY = 0, resting = false;
  const entrances = new Set<Animation>();
  transition.update(features[0]);

  function move(event: PointerEvent) {
    if (!visible || !timing.duration || event.pointerType === 'touch') return;
    clientX = event.clientX;
    clientY = event.clientY;
    pendingPointer = true;
  }
  function leave() { pendingPointer = false; target.strength = 0; }

  function drawWaves(dt: number) {
    if (pendingPointer) {
      const bounds = backdrop.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      target.x = (clientX - bounds.left) / bounds.width;
      target.y = (clientY - bounds.top) / bounds.height;
      target.strength = Number(target.y >= 0 && target.y <= 1);
      pendingPointer = false;
    }
    const ease = 1 - Math.exp(-dt * 2.4);
    pointer.x += (target.x - pointer.x) * ease;
    pointer.y += (target.y - pointer.y) * ease;
    pointer.strength += (target.strength - pointer.strength) * ease;
    for (const render of draw) render(time / 5, pointer.x, pointer.y, pointer.strength);
  }

  function paint(now: number) {
    frame = requestAnimationFrame(paint);
    if (previous && now - previous < (compact.matches ? 40 : 32)) return;
    const dt = previous ? Math.min(now - previous, 64) / timing.duration : 0;
    previous = now;
    time += dt;
    if (!forcedColors.matches) drawWaves(dt);
    const next = Math.floor(time / 17) % features.length;
    if (index !== next) {
      index = next;
      title.textContent = features[index];
      transition.update(features[index]);
    }
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    timing = readSlideTiming(hero);
    if (!timing.duration && resting) return;
    resting = !timing.duration;
    if (!timing.duration) {
      for (const animation of entrances) animation.cancel();
      entrances.clear();
      for (const render of draw) render(0, .5, .5, 0, true);
      time = index = 0;
      title.textContent = features[0];
      transition.update(features[0]);
    } else if (visible && !document.hidden) frame = requestAnimationFrame(paint);
    else leave();
  }

  let initial = true;
  const watch = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === hero) {
        visible = entry.isIntersecting;
        sync();
      } else if (entry.isIntersecting) {
        watch.unobserve(entry.target);
        if (!timing.duration || entry.target.contains(document.activeElement)) continue;
        const delayed = entry.target.classList.contains('welcome-actions') || entry.boundingClientRect.left > innerWidth / 2;
        const animation = entry.target.animate([
          { opacity: 0, translate: '0 var(--space-12)' },
          { opacity: 1, translate: '0 0' },
        ], { duration: timing.duration * 2, easing: timing.easing, fill: 'backwards',
          delay: delayed ? timing.duration / 2 : 0 });
        entrances.add(animation);
        animation.onfinish = () => entrances.delete(animation);
      }
    }
    if (initial) {
      initial = false;
      void Promise.allSettled([...entrances].map(animation => animation.finished)).then(ready);
    }
  });
  watch.observe(hero);
  for (const block of document.querySelectorAll('.welcome .intro, .welcome-actions, .library')) watch.observe(block);
  preference.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  return () => {
    ready();
    cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange', sync);
    document.removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', leave);
    preference.removeEventListener('change', sync);
    watch.disconnect();
    for (const animation of entrances) animation.cancel();
    transition.dispose();
    backdrop.replaceChildren();
  };
}
