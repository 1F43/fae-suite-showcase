/** Shows how to configure territory with geometry. */

export const territory = 'example-service-territory';
const polygon = (name: string, ring: number[][]) => ({ type: 'Feature' as const, properties: { name },
  geometry: { type: 'Polygon' as const, coordinates: [[...ring, ring[0]!]] } });
export const geometry = { type: 'FeatureCollection' as const, features: [
  polygon('Northwest', [[0, 2], [1.1, 2.25], [2.3, 1.9], [2, 1.05], [0.9, 0.8], [0, 1.05]]),
  polygon('North', [[2.3, 1.9], [3.6, 2.55], [4.5, 2.15], [4.3, 1.12], [3.15, 0.88], [2, 1.05]]),
  polygon('Northeast', [[4.5, 2.15], [5.5, 2.4], [6.4, 1.55], [6, 0.68], [5.28, 0.9], [4.3, 1.12]]),
  polygon('Southwest', [[0, 1.05], [0.9, 0.8], [2, 1.05], [2.15, -0.15], [1.4, -0.65], [0.2, -0.35]]),
  polygon('South', [[2, 1.05], [3.15, 0.88], [4.3, 1.12], [4.02, -0.32], [2.9, -0.85], [2.15, -0.15]]),
  polygon('Southeast', [[4.3, 1.12], [5.28, 0.9], [6, 0.68], [5.65, -0.7], [4.8, -0.92], [4.02, -0.32]]),
] };
export const regions = geometry.features.map(({ properties: { name } }, i) => ({ name, value: [41, 62, 87, 28, 73, 52][i]! }));
