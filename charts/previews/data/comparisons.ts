/** Shows comparisons configured with values, length, and size. */

export const values = [3, 5, 1, -2, -4, -2, 2, 5, 3, -1, 0, 4];
export const dimensions = ["Speed", "Quality", "Coverage", "Stability", "Cost"];
export const profiles = [{ name: "Team A", values: [8, 9, 6, 8, 5] }, { name: "Team B", values: [6, 7, 9, 6, 8] }];
export const polar = [{ name: "Morning", value: 18 }, { name: "Midday", value: 34 }, { name: "Afternoon", value: 27 }, { name: "Evening", value: 12 }];
export const bubbles = Array.from({ length: 16 }, (_, i) => ({ x: i + 1, y: Math.sin(i * 1.25) * 4 + i / 3, size: 4 + i * 7 % 21 }));
