/** Supplies the coordinates used to position marks in advanced chart previews. */

import { canvasColors as ink } from '@fae-suite/charts-core';
import type { SpatialMeshSeries, SpatialPoint } from '@fae-suite/charts-spatial';

type XYZ = [number, number, number];

function solid(id: string, color: string, rings: XYZ[][]): SpatialMeshSeries {
  const triangles: number[] = [], n = rings[0]!.length;
  const end = (rings.length - 1) * n;
  for (let i = 0; i < end; i++) {
    const j = i % n === n - 1 ? i - n + 1 : i + 1;
    triangles.push(i, j, i + n, j, j + n, i + n);
  }
  for (let i = 1; i < n - 1; i++) triangles.push(0, i, i + 1, end, end + i + 1, end + i);
  return { id, name: id, color, type: 'mesh', lowColor: ink.border, triangles: Uint32Array.from(triangles),
    data: rings.flat().map(([x, y, z]): SpatialPoint => ({ x, y, z })) };
}

export const wheelNames = ['Front left', 'Front right', 'Rear left', 'Rear right'];
export function rallyPickupMesh(body: string = ink.accent): SpatialMeshSeries[] {
  const box = (id: string, color: string, x: number, y: number, z: number, w: number, l: number, h: number) =>
    solid(id, color, [z, z + h].map(k => [[x-w,y-l,k], [x+w,y-l,k], [x+w,y+l,k], [x-w,y+l,k]]));
  const panel = (id: string, color: string, sections: XYZ[]) =>
    solid(id, color, sections.map(([z, front, rear]) => {
      const width = .86 - Math.max(0, z - .86) * .32;
      return [[-width, rear, z], [width, rear, z], [width, front, z], [-width, front, z]];
    }));
  const parts = [
    panel('Hood', body, [[.36, 1.83, .91], [.62, 2.02, .91], [.93, 1.95, .91], [1.02, .98, .91]]),
    box('Doors', body, 0, .015, .36, .86, .895, .66),
    box('Cargo bed', body, 0, -1.47, .36, .86, .59, .6),
    panel('Cabin', ink.textMuted, [[1, .99, -.88], [1.56, .4, -.76]]),
    panel('Roof', body, [[1.55, .44, -.81], [1.64, .34, -.74]]),
    box('Bed liner', ink.surface, 0, -1.45, .96, .76, .53, .025),
    box('Grille', ink.text, 0, 1.98, .58, .5, .045, .25),
    box('Skid plate', ink.textMuted, 0, 1.93, .35, .72, .09, .12),
    box('Light bar', ink.warning, 0, .36, 1.63, .57, .06, .08),
    box('Tailgate', body, 0, -2, .96, .86, .06, .19),
  ];
  for (const side of [-1, 1]) {
    const name = side < 0 ? 'Left ' : 'Right ';
    parts.push(box(name + 'headlight', ink.warning, side * .68, 1.97, .7, .15, .045, .12),
      box(name + 'tail light', ink.negative, side * .72, -2.06, .62, .085, .025, .29),
      box(name + 'bed rail', body, side * .81, -1.45, .96, .05, .55, .19),
      box(name + 'step', ink.textMuted, side * .91, 0, .33, .09, .78, .075),
      box(name + 'mirror', body, side * .94, .59, 1.08, .12, .07, .1));
  }
  for (let i = 0; i < 4; i++) {
    const x = i % 2 ? .96 : -.96, y = i < 2 ? 1.32 : -1.35;
    const wheel = (id: string, radius: number, width: number, color: string) =>
      solid(id, color, [x - width, x + width].map(edge => Array.from({ length: 20 }, (_, j): XYZ => {
        const a = j * Math.PI / 10;
        return [edge, y + radius * Math.cos(a), .46 + radius * Math.sin(a)];
      })));
    parts.push(wheel(wheelNames[i]!, .46, .18, ink.auxiliary),
      wheel(wheelNames[i]! + ' hub', .245, .19, ink.textMuted),
      wheel(wheelNames[i]! + ' center cap', .105, .2, body));
  }
  return parts;
}
