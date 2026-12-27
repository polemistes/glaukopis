/**
 * Where the pages of a document stand in their view, and how large: plain
 * functions, tested on their own. Pages stand one under another, or two
 * beside each other as a book lies open, joined at the spine: the first alone
 * at the right, and from there on each two that face each other, or as the
 * document says it (`sides.ts`).
 */

import { PX_PER_PT } from '$lib/ui/zoom';
import type { Zoom, Place } from '$lib/api/pages';
import { atLeft, opens, type Sides } from './sides';

/** The size of a page, in points. */
export interface Size {
  width: number;
  height: number;
}

/** The room around the pages and between those one under another, in pixels. */
export const AROUND = { top: 24, side: 24, between: 24 };
/** Two pages beside each other are shown unasked where each is at least this much of its size on paper. */
const TWO_FROM = 0.7;
/** So many rows before and after those in view stand in the document with them: two pages, or two that face each other. */
const BESIDE = { one: 2, two: 1 };

/** A row of pages: one, or two that face each other. The pages are counted from nought. */
interface Row {
  first: number;
  last: number;
  top: number;
  height: number;
}

/** The pages as they are laid out, in pixels from the top left corner of what is scrolled. */
export interface Laid {
  two: boolean;
  rows: Row[];
  lefts: number[];
  tops: number[];
  widths: number[];
  heights: number[];
  /** How wide and how high all of it is, with the room around it. */
  width: number;
  height: number;
}

const within = (n: number, least: number, most: number) => Math.min(most, Math.max(least, n));

const widest = (pages: readonly Size[]) => Math.max(1, ...pages.map((p) => p.width));
const highest = (pages: readonly Size[]) => Math.max(1, ...pages.map((p) => p.height));

/** The most that a row takes of the width: of two that face each other, the spine is in the middle whatever their sizes. */
const across = (pages: readonly Size[], two: boolean) => widest(pages) * (two ? 2 : 1);

/**
 * How many pixels a point is shown as. All pages are shown at one scale, so
 * that one that is larger than the others is seen to be.
 */
export function scaleOf(zoom: Zoom, pages: readonly Size[], two: boolean, room: Size): number {
  if (typeof zoom === 'number') return zoom * PX_PER_PT;
  const wide = Math.max(60, room.width - 2 * AROUND.side) / across(pages, two);
  if (zoom === 'width') return wide;
  if (zoom === 'page')
    return Math.min(wide, Math.max(60, room.height - 2 * AROUND.top) / highest(pages));
  return Math.min(wide, PX_PER_PT);
}

/** Whether there is room for two pages beside each other, so that they can still be read. */
export function roomForTwo(pages: readonly Size[], room: Size): boolean {
  return scaleOf(null, pages, true, room) >= TWO_FROM * PX_PER_PT;
}

/** The pages laid out at a scale, in the middle of a view that is wider than they are. */
export function lay(
  pages: readonly Size[],
  scale: number,
  two: boolean,
  room: number,
  sides: Sides = { single: !two },
): Laid {
  // Whole pixels, so that the edges of the pages are sharp, and none too many, so that pages
  // that are fitted to the view are not moved sideways in it.
  const whole = (points: number) => Math.max(1, Math.floor(points * scale + 0.001));
  const widths = pages.map((p) => whole(p.width));
  const heights = pages.map((p) => whole(p.height));
  const column = widths.reduce((a, b) => Math.max(a, b), 0) * (two ? 2 : 1);
  const width = Math.max(room, column + 2 * AROUND.side);
  const middle = Math.floor(width / 2);
  const lefts: number[] = [];
  const tops: number[] = [];
  const rows: Row[] = [];
  let top = AROUND.top;
  for (let i = 0; i < pages.length;) {
    // One that faces none stands alone, as the first at the right in a book that is opened.
    const last = two && opens(i + 1, sides) && i + 1 < pages.length ? i + 1 : i;
    const height = Math.max(heights[i], heights[last]);
    for (let n = i; n <= last; n++) {
      const left = atLeft(n + 1, sides);
      lefts.push(two ? (left ? middle - widths[n] : middle) : middle - Math.floor(widths[n] / 2));
      tops.push(top);
    }
    rows.push({ first: i, last, top, height });
    top += height + AROUND.between;
    i = last + 1;
  }
  return {
    two,
    rows,
    lefts,
    tops,
    widths,
    heights,
    width,
    height: pages.length ? top - AROUND.between + AROUND.top : 0,
  };
}

/** The row that stands at a height: the last whose top is above it. */
function rowAt(laid: Laid, y: number): number {
  const { rows } = laid;
  let lo = 0;
  let hi = rows.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (rows[mid].top <= y) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** The pages seen between two heights, counted from one; and with those beside them, which stand ready. */
export function seen(laid: Laid, from: number, to: number): { view: number[]; near: number[] } {
  if (!laid.rows.length) return { view: [], near: [] };
  const pages = (first: number, last: number) => {
    const out: number[] = [];
    for (let i = laid.rows[first].first; i <= laid.rows[last].last; i++) out.push(i + 1);
    return out;
  };
  const first = rowAt(laid, from);
  const last = Math.max(first, rowAt(laid, to));
  const beside = laid.two ? BESIDE.two : BESIDE.one;
  return {
    view: pages(first, last),
    near: pages(Math.max(0, first - beside), Math.min(laid.rows.length - 1, last + beside)),
  };
}

/** The place at a point of what is laid out: on the page there, or at the edge of the nearest. */
export function placeAt(laid: Laid, x: number, y: number): Place {
  const row = laid.rows[rowAt(laid, y)];
  if (!row) return { page: 1, x: 0.5, y: 0 };
  // On the spine itself, which is in the middle of the view as two are read, the left one.
  const [left, right] =
    laid.lefts[row.last] < laid.lefts[row.first] ? [row.last, row.first] : [row.first, row.last];
  const i = right !== left && x > laid.lefts[right] + 1 ? right : left;
  return {
    page: i + 1,
    x: within((x - laid.lefts[i]) / laid.widths[i], 0, 1),
    y: within((y - laid.tops[i]) / laid.heights[i], 0, 1),
  };
}

type Point = { x: number; y: number };

/** The page at a point of what is laid out; nothing beside all of them. */
export function pageAt(laid: Laid, x: number, y: number): number | null {
  if (!laid.rows.length) return null;
  const { page } = placeAt(laid, x, y);
  return awayFrom(laid, page, { x, y }) ? null : page;
}

/** How far a point is from a page, in pixels: nought on it. */
function awayFrom(laid: Laid, page: number, { x, y }: Point): number {
  const [left, top] = [laid.lefts[page - 1], laid.tops[page - 1]];
  return Math.hypot(
    x - within(x, left, left + laid.widths[page - 1]),
    y - within(y, top, top + laid.heights[page - 1]),
  );
}

/**
 * The page that something is drawn on from one point to another: that where it was begun, or, begun beside the pages, the
 * nearest that it goes over. One that it goes over by less than `least` pixels, having been begun at its edge, is not
 * it, where it goes over another. Nothing where it goes over none.
 */
export function drawnOn(laid: Laid, from: Point, to: Point, least: number): number | null {
  if (!laid.rows.length) return null;
  const [left, right] = [Math.min(from.x, to.x), Math.max(from.x, to.x)];
  const [top, foot] = [Math.min(from.y, to.y), Math.max(from.y, to.y)];
  const over = seen(laid, top, foot).view.flatMap((page) => {
    const [x, y] = [laid.lefts[page - 1], laid.tops[page - 1]];
    const wide = Math.min(right, x + laid.widths[page - 1]) - Math.max(left, x);
    const high = Math.min(foot, y + laid.heights[page - 1]) - Math.max(top, y);
    if (wide < 0 || high < 0) return [];
    const well = wide >= Math.min(least, right - left) && high >= Math.min(least, foot - top);
    return { page, well, away: awayFrom(laid, page, from) };
  });
  const [it] = over.sort((a, b) => Number(b.well) - Number(a.well) || a.away - b.away);
  return it?.page ?? null;
}

/** The point at which a place is laid out; of a page that is not there, the last. */
export function pointOf(laid: Laid, place: Place): { x: number; y: number } {
  if (!laid.tops.length) return { x: 0, y: 0 };
  const i = within(Math.round(place.page), 1, laid.tops.length) - 1;
  return {
    x: laid.lefts[i] + within(place.x, 0, 1) * laid.widths[i],
    y: laid.tops[i] + within(place.y, 0, 1) * laid.heights[i],
  };
}

/**
 * The page that is said to be in view: the one in the middle of it, at the
 * foot of the document the last; but one that was asked for as long as any
 * of it is seen, since the last pages may never come to the middle.
 */
export function pageInView(laid: Laid, top: number, height: number, asked = 0): number {
  if (!laid.rows.length) return 0;
  const i = asked - 1;
  if (laid.tops[i] < top + height && laid.tops[i] + laid.heights[i] > top) return asked;
  if (top + height >= laid.height - 2 && top > 0) return laid.tops.length;
  return laid.rows[rowAt(laid, top + height / 2)].first + 1;
}

/**
 * The page that a page of before now is, so that what is read stays in view
 * while pages are made anew: the nearest that looks the same, where there is
 * one, since pages may have come or gone before it; else the one on which its
 * text was `found`, where that is known, since a page that only has another
 * number printed on it looks otherwise; else the one of its number. Where as many
 * pages are there as before, one that looked the same then too, as another empty
 * one, is not it.
 */
export function followed(
  before: readonly { stamp: number }[],
  now: readonly { stamp: number }[],
  page: number,
  found: number | null = null,
): number {
  const stamp = before[page - 1]?.stamp;
  const most = Math.max(1, now.length);
  if (stamp === undefined || now[page - 1]?.stamp === stamp) return Math.min(page, most);
  const isIt = (n: number) =>
    now[n - 1]?.stamp === stamp && (now.length !== before.length || before[n - 1]?.stamp !== stamp);
  for (let by = 1; by < now.length; by++) {
    if (isIt(page + by)) return page + by;
    if (isIt(page - by)) return page - by;
  }
  return Math.min(found ?? page, most);
}
