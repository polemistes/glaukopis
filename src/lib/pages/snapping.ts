/**
 * What is drawn or dragged on a page takes hold of the edges of what is there
 * (the plan of the new typesetting, step 19): the margins, the boxes and
 * their columns, and the pictures. Plain functions over the map of a page,
 * in points from its top left corner.
 */

import type { PageMap } from '$lib/api/pages';
import type { Rect } from './drawn-boxes';

/** The edges on a page that can be taken hold of: those that stand upright, by how far from the left they are, and those that lie, by how far down. */
export interface Edges {
  xs: number[];
  ys: number[];
}

/**
 * The edges of a page: its margins, and the sides of its boxes, of the
 * columns in them, and of the pictures and tables that stand in them. The
 * box of a `name` is left out: one that is moved takes no hold of itself.
 */
export function edgesOn(
  map: PageMap,
  page: { width: number; height: number },
  but?: string,
): Edges {
  const xs: number[] = [];
  const ys: number[] = [];
  const of = ({ x, y, width, height }: Rect) => {
    xs.push(x, x + width);
    ys.push(y, y + height);
  };
  if (map.margins) {
    const { inner, outer, top, foot } = map.margins;
    const [left, right] = map.left ? [outer, inner] : [inner, outer];
    xs.push(left, page.width - right);
    ys.push(top, page.height - foot);
  }
  for (const box of map.boxes) {
    if (box.name === but || box.byLine) continue;
    of(box);
    for (const [x, width] of box.columns ?? []) xs.push(x, x + width);
    for (const thing of box.things)
      if (thing.kind === 'picture' || thing.kind === 'table') of(thing);
  }
  const sorted = (all: number[]) =>
    [...new Set(all.map((n) => Math.round(n * 100) / 100))].sort((a, b) => a - b);
  return { xs: sorted(xs), ys: sorted(ys) };
}

/** A length brought to the nearest of some edges that is no farther from it than `within`; itself where none is. */
export function held(value: number, edges: readonly number[], within: number): number {
  let best = value;
  let far = within;
  for (const edge of edges) {
    const by = Math.abs(edge - value);
    if (by <= far) [best, far] = [edge, by];
  }
  return best;
}

/**
 * A box that is moved whole, brought to where one of its sides meets an edge
 * that is no farther than `within`: its size stays.
 */
export function heldWhole(rect: Rect, edges: Edges, within: number): Rect {
  const along = (from: number, size: number, all: readonly number[]) => {
    const [start, end] = [held(from, all, within), held(from + size, all, within) - size];
    if (start === from) return end;
    if (end === from) return start;
    return Math.abs(start - from) <= Math.abs(end - from) ? start : end;
  };
  return {
    ...rect,
    x: along(rect.x, rect.width, edges.xs),
    y: along(rect.y, rect.height, edges.ys),
  };
}

/** A box that is drawn from one corner to another, each brought to the edges that are near it. */
export function heldBetween(
  a: { x: number; y: number },
  b: { x: number; y: number },
  edges: Edges,
  within: number,
): Rect {
  const [x0, x1] = [held(a.x, edges.xs, within), held(b.x, edges.xs, within)];
  const [y0, y1] = [held(a.y, edges.ys, within), held(b.y, edges.ys, within)];
  return {
    x: Math.min(x0, x1),
    y: Math.min(y0, y1),
    width: Math.abs(x1 - x0),
    height: Math.abs(y1 - y0),
  };
}
