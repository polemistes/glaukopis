/**
 * A box dragged past its page to another: what the view of the pages tells of
 * itself for that, where the box comes to stand on the page under the pointer,
 * and how fast the pages scroll where the pointer comes to the top or the foot
 * of the view. Plain functions, tested on their own; `moving.svelte.ts` drags,
 * and `Adjusting.carryBox` says where the box is then.
 */

import type { PageMap } from '$lib/api/pages';
import type { Rect } from '../drawn-boxes';
import { heldWhole, edgesOn } from '../snapping';

/** A point on a page, in points from its top left corner, with the page counted from 1. */
export interface OnPage {
  page: number;
  x: number;
  y: number;
}

/** What the view of the pages tells of itself, and does, for what is dragged on them. */
export interface Across {
  /** The page at a point of the window, or the nearest, and the point on it; nothing where there are no pages. */
  at(clientX: number, clientY: number): OnPage | null;
  /** A point of the window as one of all that the pages stand on, in points: it stays where that is scrolled. */
  sheet(clientX: number, clientY: number): { x: number; y: number };
  /** So many pixels a point is shown as. */
  scale(): number;
  /** The map of a page where it is at hand; it is asked for where it is not. */
  map(page: number): PageMap | undefined;
  /** How large a page is, in points. */
  size(page: number): { width: number; height: number } | undefined;
  /** What the pages are scrolled in. */
  scroller(): HTMLElement | undefined;
  /** Keeps a page drawn while something on it is held, though it is scrolled far out of view. */
  hold(page: number | null): void;
}

/** So near the top or the foot of the view, in pixels, a drag scrolls it. */
export const EDGE = 36;

/**
 * How far the view is scrolled at a step, in pixels, with the pointer so far
 * down the window: up near its top, down near its foot, faster the nearer the
 * edge, and not at all between.
 */
export function edgeBy(y: number, view: { top: number; bottom: number }, edge = EDGE): number {
  if (y < view.top + edge) return -Math.min(edge, view.top + edge - y) / 2;
  if (y > view.bottom - edge) return Math.min(edge, y - (view.bottom - edge)) / 2;
  return 0;
}

/**
 * Where a box comes to stand on a page when the point it is held by is at
 * `at` there: as large as it is, `grab` from that point, and taking hold of
 * the edges of what is on the page where its map is there, but those of the
 * box itself (`but`).
 */
export function standsAt(
  at: OnPage,
  grab: { x: number; y: number },
  size: { width: number; height: number },
  map: PageMap | undefined,
  page: { width: number; height: number } | undefined,
  within: number,
  but?: string,
): Rect {
  const rect = { x: at.x - grab.x, y: at.y - grab.y, width: size.width, height: size.height };
  const held = map && page ? heldWhole(rect, edgesOn(map, page, but), within) : rect;
  const round = (points: number) => Math.round(points * 100) / 100;
  return { ...held, x: round(held.x), y: round(held.y) };
}
