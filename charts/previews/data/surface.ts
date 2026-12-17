/** Shows surface configured with resolution and length. */

export function makeGrid(resolution: number) {
  const coordinates = Array.from({ length: resolution }, (_, i) => 6 * i / (resolution - 1) - 3);
  const z = coordinates.map(y => coordinates.map(x => 2 * Math.exp(-0.25 * (x * x + y * y)) + 0.6 * Math.cos(x * 1.9) * Math.sin(y * 1.8)));
  return { x: coordinates, y: coordinates, z };
}
