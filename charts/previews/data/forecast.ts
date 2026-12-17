/** Shows forecast configured with length and range. */

export const forecast = Array.from({ length: 18 }, (_, x) => {
  const center = 20 + x * 0.75 + Math.sin(x * 0.8) * 3;
  return { x, range: [center - 2 - x * 0.2, center + 2 + x * 0.2] as [number, number] };
});
