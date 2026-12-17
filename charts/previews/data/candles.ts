/** Shows candles configured with time, open, and high. */

export type Bar = { time: number; open: number; high: number; low: number; close: number; volume: number };
export type Trade = { price: number; size: number; buy: boolean };
export const tickMs = 80;
const ticksPerBar = 48;
export const step = 5 * 60_000;

export function createFeed(count = 78, tickSize = .01, enrich?: (bar: Bar, trade: Trade, first: boolean) => Bar) {
  let seed = 1186;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  let time = Date.UTC(2026, 0, 5, 14, 30) - step;
  let price = Math.round(186.4 / tickSize);
  let bar: Bar;
  let index = 0;
  function nextTick() {
    const first = index === 0;
    if (first) time += step;
    const buy = random() < .5 + .08 * Math.sin(time / step / 5);
    const distance = Math.floor(random() * (tickSize === .25 ? 1.6 : 13));
    price += (buy ? 1 : -1) * distance;
    const close = Math.round(price * tickSize * 100) / 100;
    const size = 1 + Math.floor(random() ** 2 * 28);
    bar = first ? { time, open: close, high: close, low: close, close, volume: size }
      : { time, open: bar.open, high: Math.max(bar.high, close), low: Math.min(bar.low, close), close, volume: bar.volume + size };
    index = (index + 1) % ticksPerBar;
    return { first, bar: enrich ? enrich(bar, { price: close, size, buy }, first) : bar };
  }
  const initialBars = Array.from({ length: count }, () => {
    for (let i = 1; i < ticksPerBar; i++) nextTick();
    return nextTick().bar;
  });
  return { initialBars, nextTick };
}
