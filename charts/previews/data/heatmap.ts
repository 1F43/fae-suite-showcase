/** Supplies time slots and traffic values for the heatmap preview. */

export const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
export const hours = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"];
const traffic = [
  [12, 16, 18, 14, 11], [31, 46, 59, 42, 36], [48, 62, 83, 71, 54],
  [37, 59, 92, 85, 62], [26, 45, 69, 53, 47], [12, 23, 36, 24, 19],
];
export const cells = traffic.flatMap((row, yIndex) => row.map((value, xIndex) => ({ xIndex, yIndex, value })));
