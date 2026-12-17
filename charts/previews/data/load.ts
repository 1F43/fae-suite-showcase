/** Shows load configured with seconds. */

export function utilization(seconds: number) {
  return Math.round(62 + 19 * Math.sin(seconds * 0.7) + 10 * Math.cos(seconds * 1.9));
}
