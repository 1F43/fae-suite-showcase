/** Builds sample price rows for the footprint chart preview. */

import type { Bar, Trade } from '../charts/previews/data/candles';

export function footprintTrades() {
  const empty = (price: number) => ({ price, buyTrades: 0, sellTrades: 0, buyVolume: 0, sellVolume: 0 });
  const levels = new Map<number, ReturnType<typeof empty>>();
  let buyTradesCount = 0, sellTradesCount = 0, buyVolume = 0, sellVolume = 0;
  return (bar: Bar, { price, size, buy }: Trade, first: boolean) => {
    if (first) {
      levels.clear();
      buyTradesCount = sellTradesCount = buyVolume = sellVolume = 0;
    }
    const level = levels.get(price) ?? empty(price);
    if (buy) {
      level.buyTrades++;
      level.buyVolume += size;
      buyTradesCount++;
      buyVolume += size;
    } else {
      level.sellTrades++;
      level.sellVolume += size;
      sellTradesCount++;
      sellVolume += size;
    }
    levels.set(price, level);
    const priceLevels = Array.from(levels.values(), entry => {
      const trades = entry.buyTrades + entry.sellTrades, volume = entry.buyVolume + entry.sellVolume;
      return { ...entry, trades, volume, averageSize: volume / trades,
        averageBuySize: entry.buyVolume / (entry.buyTrades || 1),
        averageSellSize: entry.sellVolume / (entry.sellTrades || 1) };
    }).sort((a, b) => a.price - b.price);
    return { ...bar, footprint: { priceLevels, actualTickSize: .25, aggregationStep: 1,
      buyTradesCount, sellTradesCount, buyVolume, sellVolume } };
  };
}
