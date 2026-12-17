/** Shows stream configured with levels, batch, and phase. */

export function updateLevels(levels: Float32Array, batch: number, phase: number) {
  const channels = levels.length / 2;
  for (let i = 0; i < batch; i++) {
    const index = Math.floor(Math.random() * levels.length);
    const band = Math.floor(index / 2) / channels, side = index % 2;
    const drift = band - 0.5 - 0.3 * Math.sin(phase + side);
    const energy = Math.exp(-24 * drift * drift) * (0.6 + 0.4 * Math.sin(band * 48 + side + phase * 3));
    levels[index] = levels[index]! * 0.82 + 0.18 * (0.8 * energy + 0.2 * Math.random());
  }
}
