import assert from 'node:assert/strict';
import test from 'node:test';
import { rallyPickupMesh } from '../advanced/geometry.ts';
import { footprintTrades } from '../advanced/footprintRows.ts';
import { createFeed } from '../charts/previews/data/candles.ts';

test('each wheel has a unique sensor and faces stay within their part', () => {
  const parts = rallyPickupMesh();
  assert.equal(new Set(parts.map(part => part.id)).size, parts.length);
  assert.equal(parts.filter(part => /^(Front|Rear) (left|right)$/.test(part.name)).length, 4);
  for (const part of parts) assert.ok(part.triangles.every(i => i >= 0 && i < part.data.length));
});

test('live footprints account for every trade and reset on a new candle', () => {
  const { nextTick } = createFeed(7, .25, footprintTrades());
  for (let i = 0; i < 48 * 8; i++) {
    const { first, bar } = nextTick();
    assert.equal(first, i % 48 === 0);
    assert.equal(bar.footprint.priceLevels.reduce((sum, level) => sum + level.volume, 0), bar.volume);
    assert.equal(bar.footprint.buyTradesCount + bar.footprint.sellTradesCount, i % 48 + 1);
  }
});
