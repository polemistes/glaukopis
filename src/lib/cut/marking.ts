/**
 * Where the picture of the screen lies in a window that marks, and the
 * rectangle a press and a drag mark on it, in the picture's own pixels
 * (record 0164). Over a monitor the picture lies one pixel of it to one of
 * the screen, from the window's corner; fitted, it is made as large as the
 * window holds, never larger than one to one, in its middle.
 */

import type { CutRect, CutView } from '$lib/api/cut';

/** Where the picture lies in the window, in the page's pixels (CSS). */
export interface Lying {
  left: number;
  top: number;
  width: number;
  height: number;
  /** The page's pixels to one of the picture's. */
  scale: number;
}

/**
 * Where the picture lies in a window `box` wide and high, in the page's
 * pixels, on a screen of `ratio` pixels to one of the page's.
 */
export function lyingOf(
  view: CutView,
  box: { width: number; height: number },
  ratio: number,
): Lying {
  const one = 1 / (ratio > 0 ? ratio : 1);
  const scale = view.fitted ? Math.min(one, box.width / view.width, box.height / view.height) : one;
  const width = view.width * scale;
  const height = view.height * scale;
  return view.fitted
    ? { left: (box.width - width) / 2, top: (box.height - height) / 2, width, height, scale }
    : { left: 0, top: 0, width, height, scale };
}

/** A point of the page as a point of the picture, kept within it. */
export function pointOf(lying: Lying, view: CutView, x: number, y: number) {
  const within = (v: number, most: number) => Math.min(most, Math.max(0, v));
  return {
    x: within((x - lying.left) / lying.scale, view.width),
    y: within((y - lying.top) / lying.scale, view.height),
  };
}

/** The rectangle between two points of the picture, in its whole pixels. */
export function rectBetween(a: { x: number; y: number }, b: { x: number; y: number }): CutRect {
  const x = Math.round(Math.min(a.x, b.x));
  const y = Math.round(Math.min(a.y, b.y));
  return {
    x,
    y,
    width: Math.round(Math.max(a.x, b.x)) - x,
    height: Math.round(Math.max(a.y, b.y)) - y,
  };
}

/** A rectangle of the picture where it lies in the page. */
export function shownOf(lying: Lying, rect: CutRect) {
  return {
    left: lying.left + rect.x * lying.scale,
    top: lying.top + rect.y * lying.scale,
    width: rect.width * lying.scale,
    height: rect.height * lying.scale,
  };
}

/** Whether a rectangle is anything to cut: a press without a drag is not. */
export const isMarked = (rect: CutRect) => rect.width >= 1 && rect.height >= 1;

/** The size said beside the rectangle, in the picture's pixels. */
export const sizeOf = (rect: CutRect) => `${rect.width} × ${rect.height}`;
