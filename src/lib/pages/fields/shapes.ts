/** What a box or a picture is cut to (`Shape` in `crates/pages/src/read/shapes.rs`), and the shapes that are offered. */

export type Point = [x: number, y: number];
/** From point to point, each in parts of the width and the height. */
export type Shape = 'square' | 'round' | { points: Point[] };

export type ShapeId = 'square' | 'round' | 'diamond' | 'triangle' | 'slant-start' | 'slant-end';

const points = (...all: Point[]): Shape => ({ points: all });

export const SHAPES: readonly (readonly [ShapeId, Shape])[] = [
  ['square', 'square'],
  ['round', 'round'],
  ['diamond', points([0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5])],
  ['triangle', points([0.5, 0], [1, 1], [0, 1])],
  ['slant-start', points([0.25, 0], [1, 0], [1, 1], [0, 1])],
  ['slant-end', points([0, 0], [1, 0], [0.75, 1], [0, 1])],
];

const same = (a: Shape, b: Shape) =>
  typeof a === 'string' || typeof b === 'string'
    ? a === b
    : a.points.length === b.points.length &&
      a.points.every(([x, y], i) => {
        const [u, v] = b.points[i];
        return Math.abs(x - u) < 1e-3 && Math.abs(y - v) < 1e-3;
      });

/** Which of those that are offered a shape is; nothing of one of its own. */
export const shapeId = (shape: Shape): ShapeId | null =>
  SHAPES.find(([, offered]) => same(offered, shape))?.[0] ?? null;
