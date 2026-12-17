/** Shows field data configured with n, length, and values. */

export function scalarGrid(n: number) {
  const axis = Array.from({ length: n }, (_, i) => i * 2 / (n - 1) - 1);
  const values: number[] = [];
  for (const z of axis) for (const y of axis) for (const x of axis) {
    const ring = Math.hypot(x, y) - 0.62;
    const core = Math.exp(-8 * (x * x + y * y) - 4 * z * z);
    values.push(Math.exp(-14 * (ring * ring + (z - x * y) ** 2)) + core * 0.42);
  }
  return { x: axis, y: axis, z: axis, values };
}

export function columns(n: number) {
  return Array.from({ length: n * n }, (_, i) => {
    const x = i % n, y = Math.floor(i / n);
    return { x, y, z: Math.round(50 + 35 * Math.cos(x * 1.2) * Math.sin(y + 1) + y * 3) };
  });
}

export function vectors(n: number) {
  const data = [];
  for (let z = -1; z <= 1; z++) for (let i = 0; i < n * n; i++) {
    const x = i % n - (n - 1) / 2, y = Math.floor(i / n) - (n - 1) / 2;
    data.push({ x, y, z, vector: [-y / n, x / n, 0.25 + z * 0.12] as const });
  }
  return data;
}
