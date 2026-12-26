/**
 * What is drawn or dragged on a page takes hold of the edges of what is there:
 * the margins, the boxes and their columns, and the pictures. Plain functions
 * over the map of a page, in points from its top left corner.
 */

import type { PageMap } from '$lib/api/pages';
import type { Rect } from './drawn-boxes';
import { isOpen } from './shapes/runs';

/** The edges on a page that can be taken hold of: those that stand upright, by how far from the left they are, and those that lie, by how far down. */
export interface Edges {
  xs: number[];
  ys: number[];
  /** The middles of the page and of its boxes, which the middle of what is moved takes hold of. */
  middles?: { xs: number[]; ys: number[] };
}

/** As much of a page as something takes that is turned so many degrees about its middle. */
export function aroundOf({ x, y, width, height }: Rect, turn = 0): Rect {
  if (!turn) return { x, y, width, height };
  const a = (turn * Math.PI) / 180;
  const [cos, sin] = [Math.abs(Math.cos(a)), Math.abs(Math.sin(a))];
  const [wide, high] = [width * cos + height * sin, width * sin + height * cos];
  return { x: x + (width - wide) / 2, y: y + (height - high) / 2, width: wide, height: high };
}

/** The least part of a page that has all of some things in it. */
export function bounds(all: readonly Rect[]): Rect {
  const [left, top] = [Math.min(...all.map((a) => a.x)), Math.min(...all.map((a) => a.y))];
  const right = Math.max(...all.map((a) => a.x + a.width));
  const foot = Math.max(...all.map((a) => a.y + a.height));
  return { x: left, y: top, width: right - left, height: foot - top };
}

/** A box no wider or no higher than this, which is an open line, lies or stands upright, in points. */
const STRAIGHT = 12;

/**
 * The edges of a page: its margins, and the sides of its boxes, of the
 * columns in them, and of the pictures and tables that stand in them; and the
 * middles of the page and of the boxes. A line that was drawn has its two ends
 * and its sides, where it lies or stands upright; else none, since the room of
 * its box is seen nowhere. The boxes of some names are left out:
 * what is moved takes no hold of itself.
 */
export function edgesOn(
  map: PageMap,
  page: { width: number; height: number },
  ...but: readonly (string | undefined)[]
): Edges {
  const xs: number[] = [];
  const ys: number[] = [];
  const middles = { xs: [page.width / 2], ys: [page.height / 2] };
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
    if (but.includes(box.name) || box.byLine) continue;
    if (isOpen(box.shape)) {
      const { x, y, width, height } = box;
      const half = Math.min(width, height) / 2;
      if (box.turn || 2 * half > STRAIGHT) continue;
      // It is drawn along the middle of itself, and its box goes half its thickness past its ends.
      of(
        width > height
          ? { x: x + half, y, width: width - 2 * half, height }
          : { x, y: y + half, width, height: height - 2 * half },
      );
      continue;
    }
    const around = aroundOf(box, box.turn);
    of(around);
    middles.xs.push(around.x + around.width / 2);
    middles.ys.push(around.y + around.height / 2);
    if (box.turn) continue;
    for (const [x, width] of box.columns ?? []) xs.push(x, x + width);
    for (const thing of box.things)
      if (thing.kind === 'picture' || thing.kind === 'table') of(thing);
  }
  const sorted = (all: number[]) =>
    [...new Set(all.map((n) => Math.round(n * 100) / 100))].sort((a, b) => a - b);
  return {
    ...{ xs: sorted(xs), ys: sorted(ys) },
    middles: { xs: sorted(middles.xs), ys: sorted(middles.ys) },
  };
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
 * A box that is moved whole, brought to where one of its sides meets an edge,
 * or its middle another middle, that is no farther than `within`: its size stays.
 */
export function heldWhole(rect: Rect, edges: Edges, within: number): Rect {
  const along = (
    from: number,
    size: number,
    all: readonly number[],
    middles: readonly number[] = [],
  ) => {
    const could = [
      held(from, all, within),
      held(from + size, all, within) - size,
      held(from + size / 2, middles, within) - size / 2,
    ].filter((to) => to !== from);
    return could.reduce(
      (best, to) => (Math.abs(to - from) < Math.abs(best - from) ? to : best),
      could[0] ?? from,
    );
  };
  return {
    ...rect,
    x: along(rect.x, rect.width, edges.xs, edges.middles?.xs),
    y: along(rect.y, rect.height, edges.ys, edges.middles?.ys),
  };
}

/** The edges that something stands at, and the middles that its middle is in: they are shown while it is moved. */
export function linesAt({ x, y, width, height }: Rect, edges: Edges): Edges {
  const near = (all: readonly number[] = [], ...at: number[]) =>
    all.filter((edge) => at.some((one) => Math.abs(edge - one) < 0.02));
  return {
    xs: [...near(edges.xs, x, x + width), ...near(edges.middles?.xs, x + width / 2)],
    ys: [...near(edges.ys, y, y + height), ...near(edges.middles?.ys, y + height / 2)],
  };
}
