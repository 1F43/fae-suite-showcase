/** Shows spatial configured with offset, length, and z. */

export const cloud = (offset: number) => Array.from({ length: 36 }, (_, i) => ({
  x: offset + Math.cos(i * 1.8) * (1 + i % 4) / 3,
  y: offset * 0.65 + Math.sin(i * 1.8) * (1 + i % 5) / 3,
  z: i / 8 + Math.sin(i * 0.8 + offset),
}));
