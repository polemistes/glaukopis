/** The shapes that are offered for a box or an image to be cut to (`Shape` in `crates/pages/src/read/shapes.rs`); any other is drawn (`shapes/`). */

import type { Shape, ShapePoint } from '$lib/api/pages';

export type { Shape } from '$lib/api/pages';

export type ShapeId = 'square' | 'round' | 'diamond' | 'triangle' | 'slant-start' | 'slant-end';

/** From corner to corner, each in parts of the width and the height. */
const corners = (...all: [x: number, y: number][]): Shape => ({
  runs: [{ points: all.map(([x, y]) => ({ x, y })) }],
});

export const SHAPES: readonly (readonly [ShapeId, Shape])[] = [
  ['square', 'square'],
  ['round', 'round'],
  ['diamond', corners([0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5])],
  ['triangle', corners([0.5, 0], [1, 1], [0, 1])],
  ['slant-start', corners([0.25, 0], [1, 0], [1, 1], [0, 1])],
  ['slant-end', corners([0, 0], [1, 0], [0.75, 1], [0, 1])],
];

const near = (a: number, b: number) => Math.abs(a - b) < 1e-3;
const samePoint = (a: ShapePoint, b: ShapePoint) =>
  near(a.x, b.x) && near(a.y, b.y) && !a.in && !a.out && !b.in && !b.out;

function same(a: Shape, b: Shape): boolean {
  if (typeof a === 'string' || typeof b === 'string') return a === b;
  if (a.runs.length !== b.runs.length) return false;
  return a.runs.every(({ open, points }, i) => {
    const other = b.runs[i];
    const isAsMany = !open === !other.open && points.length === other.points.length;
    return isAsMany && points.every((point, n) => samePoint(point, other.points[n]));
  });
}

/** Which of those that are offered a shape is; nothing of one of its own. */
export const shapeId = (shape: Shape): ShapeId | null =>
  SHAPES.find(([, offered]) => same(offered, shape))?.[0] ?? null;
