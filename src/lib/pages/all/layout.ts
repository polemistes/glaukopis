/**
 * Where the pages stand in the view of all pages: small, in rows, two that face
 * each other together, as many as the width holds, each group under its
 * heading. Plain functions, tested on their own; what is drawn of them is only
 * what is in view (`seenOf`).
 */

import type { Size } from '../laid';
import { atLeft, opens, type Sides } from '../sides';

/** The room around and between, in pixels. */
export const ROOM = {
  /** Around all of it. */
  around: 24,
  /** Between two pages or two that face each other beside them. */
  between: 20,
  /** Under a row, for the numbers of its pages. */
  label: 22,
  /** Between two rows. */
  rows: 12,
  /** A heading, and the room before it. */
  heading: 34,
  before: 18,
};

/** How high a page is shown, in pixels: the steps of the zoom, and the one at first. */
export const HEIGHTS = [80, 110, 150, 210, 300] as const;
export const HEIGHT = 1;

/** A page in its place, in pixels from the top left corner of what is scrolled. */
export interface Placed {
  /** Counted from 1. */
  n: number;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Which of two that face each other it is, where it is one of such; alone, nothing. */
  side?: 'left' | 'right';
  /** It and the page beside it are shown together, as they face each other. */
  paired?: boolean;
}

/** A heading in its place: of a group, by where it is among those that are shown. */
export interface Heading {
  group: number;
  y: number;
}

export interface Row {
  top: number;
  /** Where the next begins. */
  bottom: number;
  /** The places of its pages among all that are placed. */
  first: number;
  last: number;
}

export interface AllLaid {
  width: number;
  height: number;
  placed: Placed[];
  headings: Heading[];
  rows: Row[];
  /** Where each page that is placed is among them, by its number. */
  at: Map<number, number>;
  /** Of two that face each other the one at the right comes first. */
  fromRight: boolean;
}

/** The pages of a group as they are seen together: one, or two that face each other (`sides.ts`). */
export function unitsOf(pages: readonly number[], sides: Sides): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < pages.length; i++) {
    const n = pages[i];
    if (opens(n, sides) && pages[i + 1] === n + 1) {
      out.push([n, n + 1]);
      i++;
    } else out.push([n]);
  }
  return out;
}

/**
 * Lays out the groups of pages, each a list of the numbers of its pages, the
 * heading of each where `headed` says it has one, at a height of `high`
 * pixels for the highest page, in a view `width` wide.
 */
export function layAll(
  groups: readonly { pages: readonly number[]; headed: boolean }[],
  sizes: readonly Size[],
  sides: Sides,
  high: number,
  width: number,
): AllLaid {
  const { single } = sides;
  const tallest = Math.max(1, ...sizes.map((s) => s.height));
  const scale = high / tallest;
  const widest = Math.max(1, ...sizes.map((s) => s.width));
  const page = Math.max(1, Math.round(widest * scale));
  const slot = single ? page : 2 * page;
  const across = Math.max(
    1,
    Math.floor((width - 2 * ROOM.around + ROOM.between) / (slot + ROOM.between)),
  );
  const placed: Placed[] = [];
  const headings: Heading[] = [];
  const rows: Row[] = [];
  const at = new Map<number, number>();
  let y = ROOM.around - ROOM.before;
  groups.forEach((group, g) => {
    y += ROOM.before;
    if (group.headed) {
      headings.push({ group: g, y });
      y += ROOM.heading;
    }
    const units = unitsOf(group.pages, sides);
    for (let u = 0; u < units.length; u += across) {
      const row: Row = { top: y, bottom: 0, first: placed.length, last: placed.length - 1 };
      let rowHigh = 0;
      units.slice(u, u + across).forEach((unit, column) => {
        const left = ROOM.around + column * (slot + ROOM.between);
        const paired = unit.length === 2;
        for (const n of unit) {
          const size = sizes[n - 1] ?? { width: widest, height: tallest };
          const [w, h] = [
            Math.max(1, Math.round(size.width * scale)),
            Math.max(1, Math.round(size.height * scale)),
          ];
          const side: Placed['side'] = single ? undefined : atLeft(n, sides) ? 'left' : 'right';
          const x = single
            ? left + Math.floor((page - w) / 2)
            : side === 'left'
              ? left + page - w
              : left + page;
          at.set(n, placed.length);
          placed.push({
            n,
            x,
            y,
            width: w,
            height: h,
            ...(side ? { side } : {}),
            ...(paired ? { paired } : {}),
          });
          rowHigh = Math.max(rowHigh, h);
        }
      });
      row.last = placed.length - 1;
      y += rowHigh + ROOM.label;
      row.bottom = y + ROOM.rows;
      rows.push(row);
      y += ROOM.rows;
    }
  });
  const wide =
    ROOM.around * 2 +
    Math.min(across, Math.max(1, ...groups.map((g) => unitsOf(g.pages, sides).length))) *
      (slot + ROOM.between) -
    ROOM.between;
  return {
    width: Math.max(width, wide),
    height: y - ROOM.rows + ROOM.around,
    placed,
    headings,
    rows,
    at,
    fromRight: !single && !!sides.boundRight,
  };
}

/** The pages placed between two heights, as their places among all that are placed: those in view, and those near, which are had ready. */
export function seenOf(
  laid: AllLaid,
  from: number,
  to: number,
  near = 0,
): { view: number[]; near: number[] } {
  const take = (a: number, b: number) => {
    const out: number[] = [];
    for (const row of laid.rows) {
      if (row.bottom < a || row.top > b) continue;
      for (let i = row.first; i <= row.last; i++) out.push(i);
    }
    return out;
  };
  return { view: take(from, to), near: take(from - near, to + near) };
}

/** The page that an arrow leads to from another, as they are seen: beside it, on into the row before or after it; or over it or under it. Nothing past the first and the last. */
export function fromBy(laid: AllLaid, n: number, arrow: string): number | null {
  const i = laid.at.get(n);
  const nth = i === undefined ? -1 : laid.rows.findIndex((row) => row.first <= i && i <= row.last);
  if (i === undefined || nth < 0) return null;
  const inRow = (row: Row | undefined) =>
    row ? laid.placed.slice(row.first, row.last + 1).sort((a, b) => a.x - b.x) : [];
  const own = inRow(laid.rows[nth]);
  const from = laid.placed[i];
  const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[arrow];
  if (!by) return null;
  const next = inRow(laid.rows[nth + by]);
  if (arrow === 'ArrowLeft' || arrow === 'ArrowRight')
    return (own[own.indexOf(from) + by] ?? (by > 0 ? next[0] : next.at(-1)))?.n ?? null;
  const middle = ({ x, width }: Placed) => x + width / 2;
  const off = (one: Placed) => Math.abs(middle(one) - middle(from));
  const [first, ...more] = next;
  return first ? more.reduce((best, one) => (off(one) < off(best) ? one : best), first).n : null;
}

/** Where a heading or a page stands, for one that is gone to: its top. */
export function topOf(laid: AllLaid, n: number): number | null {
  const i = laid.at.get(n);
  return i === undefined ? null : laid.placed[i].y;
}

/** A page that is to stay where it is seen, and how far its middle is from that of the view, in pixels. */
export interface InMiddle {
  n: number;
  off: number;
}

/** The page in the middle of a view, scrolled so far down and so high: of the row there the one of `rather`, or the middle one. Nothing where there are none. */
export function middleOf(
  laid: AllLaid,
  scrolled: number,
  high: number,
  rather = 0,
): InMiddle | null {
  const middle = scrolled + high / 2;
  const row = laid.rows.reduce<Row | null>((best, one) => {
    const off = (of: Row) => Math.max(of.top - middle, middle - of.bottom, 0);
    return best && off(best) <= off(one) ? best : one;
  }, null);
  if (!row) return null;
  const pages = laid.placed.slice(row.first, row.last + 1);
  const page = pages.find(({ n }) => n === rather) ?? pages[Math.floor(pages.length / 2)];
  return { n: page.n, off: page.y + page.height / 2 - middle };
}

/** How far down a view that is so high is scrolled for such a page to be where it was. */
export function scrolledTo(laid: AllLaid, { n, off }: InMiddle, high: number): number | null {
  const i = laid.at.get(n);
  if (i === undefined) return null;
  const { y, height } = laid.placed[i];
  return Math.max(0, y + height / 2 - off - high / 2);
}

// ---- where a page that is moved will stand ----

/** A place a page can be put: before the page `to`, or after the last of its pages where `to` is one past that; and where its line is drawn. */
export interface Slot {
  to: number;
  x: number;
  y: number;
  height: number;
}

/**
 * The places between pages that some pages can be put in, shown by a line:
 * before each of the pages `among`, and after the last of them. Between two
 * that face each other the line is at the spine.
 */
export function slotsOf(laid: AllLaid, among: readonly number[]): Slot[] {
  const out: Slot[] = [];
  const half = ROOM.between / 2;
  /** The line at one edge of a page: past it, but at the spine, where the page that faces it stands or would. */
  const edge = (p: Placed, right: boolean) => {
    const room = p.side === (right ? 'left' : 'right') ? 0 : half;
    return right ? p.x + p.width + room : p.x - room;
  };
  for (const n of among) {
    const i = laid.at.get(n);
    if (i === undefined) continue;
    const p = laid.placed[i];
    out.push({ to: n, x: edge(p, laid.fromRight), y: p.y, height: p.height });
  }
  const last = among[among.length - 1];
  const i = last === undefined ? undefined : laid.at.get(last);
  if (i !== undefined) {
    const p = laid.placed[i];
    out.push({ to: last + 1, x: edge(p, !laid.fromRight), y: p.y, height: p.height });
  }
  return out;
}

/** The slot nearest to a point, of those given; nothing where there are none. */
export function nearest(slots: readonly Slot[], x: number, y: number): Slot | null {
  let best: Slot | null = null;
  let far = Infinity;
  for (const slot of slots) {
    const dy = y < slot.y ? slot.y - y : y > slot.y + slot.height ? y - slot.y - slot.height : 0;
    const d = Math.hypot(slot.x - x, dy * 2);
    if (d < far) [best, far] = [slot, d];
  }
  return best;
}
