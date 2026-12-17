/** Shows spatial series configured with line, length, and z. */

export function points(line: boolean) {
  return Array.from({ length: line ? 39 : 24 }, (_, i) => {
    const t = i * (line ? 0.36 : 2.4);
    return { x: Math.cos(t), y: Math.sin(t), z: line ? i : (i * 17) % 23, ...(!line && { magnitude: 1 + (i * 7) % 13 }) };
  });
}
