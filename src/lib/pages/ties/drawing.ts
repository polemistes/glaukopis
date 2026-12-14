/**
 * How a tie is drawn over the pages (sketch 26a): the line from one of its
 * words to the other, from the side of each that faces the other, with its
 * mark in the middle of what is seen of it. Where one of the words is beyond
 * what is in view, the line goes to the edge of the view it is beyond, and
 * the mark stands in the middle of what is seen. All in pixels of what the
 * pages are scrolled in. Plain functions, tested on their own.
 */

/** A part of what is scrolled, in pixels. */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

type Point = [number, number];

/** The line of a tie as it is drawn: its path, and where its mark stands. */
export interface Line {
  path: string;
  mark: Point;
  /** It goes on beyond what is seen. */
  cut: boolean;
}

/** How far a line bows to one side, of its length; and the least a line is long to bow at all. */
const BOW = 0.12;
const LEAST = 24;

/** Where the line leaves each of two words: the sides of them that face each other. */
export function ends(a: Rect, b: Rect): [Point, Point] {
  const middle = (r: Rect): Point => [r.x + r.width / 2, r.y + r.height / 2];
  if (a.x + a.width <= b.x)
    return [
      [a.x + a.width, middle(a)[1]],
      [b.x, middle(b)[1]],
    ];
  if (b.x + b.width <= a.x)
    return [
      [a.x, middle(a)[1]],
      [b.x + b.width, middle(b)[1]],
    ];
  if (a.y <= b.y)
    return [
      [middle(a)[0], a.y + a.height],
      [middle(b)[0], b.y],
    ];
  return [
    [middle(a)[0], a.y],
    [middle(b)[0], b.y + b.height],
  ];
}

/** What of a line from one point to another is within a part of what is scrolled; nothing where none of it is. */
export function clipped(from: Point, to: Point, within: Rect): [Point, Point] | null {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  let [enter, leave] = [0, 1];
  const sides: [number, number][] = [
    [-dx, from[0] - within.x],
    [dx, within.x + within.width - from[0]],
    [-dy, from[1] - within.y],
    [dy, within.y + within.height - from[1]],
  ];
  for (const [p, q] of sides) {
    if (p === 0) {
      if (q < 0) return null;
      continue;
    }
    const r = q / p;
    if (p < 0) enter = Math.max(enter, r);
    else leave = Math.min(leave, r);
    if (enter > leave) return null;
  }
  const at = (t: number): Point => [from[0] + t * dx, from[1] + t * dy];
  return [at(enter), at(leave)];
}

const inside = ([x, y]: Point, r: Rect) =>
  x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height;
const round = (n: number) => Math.round(n * 10) / 10;
const point = ([x, y]: Point) => `${round(x)} ${round(y)}`;

/** The line between the two words of a tie as it is seen within a part of what is scrolled; nothing where none of it is seen. */
export function lineOf(a: Rect, b: Rect, view: Rect): Line | null {
  const [from, to] = ends(a, b);
  const seen = clipped(from, to, view);
  if (!seen) return null;
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const long = Math.hypot(dx, dy);
  if (inside(from, view) && inside(to, view) && long >= LEAST) {
    // Bowed a little: downwards where it goes across, and to the right where it goes down.
    const across = Math.abs(dx) >= Math.abs(dy);
    const bend: Point = [
      (from[0] + to[0]) / 2 + (across ? 0 : long * BOW),
      (from[1] + to[1]) / 2 + (across ? long * BOW : 0),
    ];
    const mark: Point = [
      0.25 * from[0] + 0.5 * bend[0] + 0.25 * to[0],
      0.25 * from[1] + 0.5 * bend[1] + 0.25 * to[1],
    ];
    return { path: `M ${point(from)} Q ${point(bend)} ${point(to)}`, mark, cut: false };
  }
  const [p, q] = seen;
  return {
    path: `M ${point(p)} L ${point(q)}`,
    mark: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
    cut: !inside(from, view) || !inside(to, view),
  };
}
