/** Supplies daily traffic figures for the showcase plots. */

export function dailyTraffic(date: number) {
  const weekly = Math.sin(date * Math.PI * 2 / 7);
  const trend = Math.sin(date * .21);
  const visits = Math.round(2800 + 590 * trend + 510 * weekly + 320 * Math.cos(date * 1.91));
  const signups = Math.round(visits * (.36 + .1 * Math.cos(date * .47)) + 140 * Math.sin(date * 1.18));
  return { date, visits, signups };
}
