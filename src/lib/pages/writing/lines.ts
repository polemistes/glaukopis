/**
 * Where the cursor stands on the pages, by the lines of its text as the
 * engine tells of them (`pagesLetters`): each with the places in it where the
 * cursor can stand. Plain functions over those lines, in points of a page.
 */

import type { LettersLine, MapBox } from '$lib/api/pages';

/** The line that the cursor is on, where one place in the text is on two: at the end of the one and the beginning of the next. */
export interface OnLine {
  page: number;
  box?: string;
  /** From the top of the page to the line; not where it is not known, as after something was written. */
  y?: number;
}

/** Where the cursor stands: on a page, as high as its line, and turned as that is. */
export interface Stand {
  page: number;
  box: string;
  x: number;
  y: number;
  height: number;
  turns: readonly [x: number, y: number, by: number][];
  line: LettersLine;
}

const first = (line: LettersLine) => line.stops[0];
const last = (line: LettersLine) => line.stops[line.stops.length - 1];

/** Whether a line is read from right to left, as its places tell. */
export const backwards = (line: LettersLine) =>
  line.stops.length > 1 && last(line)[1] < first(line)[1];

/** How far across the page a place in a text is on a line: past the last of it by the spaces that are not printed there. */
export function xAt(line: LettersLine, at: number): number {
  const { stops } = line;
  // The last place that is not after it: within what is drawn as one, as a field, that is where this begins.
  let [low, high] = [0, stops.length - 1];
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (stops[middle][0] <= at) low = middle;
    else high = middle - 1;
  }
  const [stop, x] = stops[low];
  if (low < stops.length - 1 || at <= stop) return x;
  return x + (at - stop) * line.space * (backwards(line) ? -1 : 1);
}

/** The place on a line that is nearest to so far across the page. */
export function placeAt(line: LettersLine, x: number): number {
  let [at, least] = [first(line)[0], Infinity];
  for (const [stop, there] of line.stops) {
    const off = Math.abs(there - x);
    if (off < least) [at, least] = [stop, off];
  }
  return at;
}

/** The first and the last place on a line. */
export const endsOf = (line: LettersLine): [number, number] => [first(line)[0], last(line)[0]];

/**
 * The line that a place in a text is on. What is printed more than once, as a
 * header, is where the writer is; and of a place that is on two lines it is the
 * one that the cursor was brought to, or the later.
 */
export function lineOf(
  lines: readonly LettersLine[],
  at: number,
  on?: OnLine | null,
): LettersLine | null {
  const there = lines.filter((line) => line.stops.length);
  const holds = there.filter(({ stops }) => stops.some(([stop]) => stop === at));
  const here = (all: LettersLine[]) => {
    const near = all.filter(({ page, box }) => page === on?.page && (!on.box || box === on.box));
    return near.length ? near : all;
  };
  const some = here(holds);
  if (some.length) {
    const y = on?.y;
    if (y === undefined) return some[some.length - 1];
    const off = (line: LettersLine) => (line.page === on?.page ? Math.abs(line.y - y) : Infinity);
    return some.reduce((best, line) => (off(line) < off(best) ? line : best));
  }
  // Past the end of a line, in spaces that are not printed; or on no line yet, since it was just written.
  const before = here(there.filter((line) => first(line)[0] <= at));
  if (!before.length) return here(there)[0] ?? null;
  return before.reduce((best, line) => (last(line)[0] >= last(best)[0] ? line : best));
}

/** Where the cursor stands at a place in a text; nowhere where none of the text is on the pages. */
export function standIn(
  lines: readonly LettersLine[],
  at: number,
  on?: OnLine | null,
): Stand | null {
  const line = lineOf(lines, at, on);
  if (!line) return null;
  const { page, box, y, height, turns = [] } = line;
  return { page, box, x: xAt(line, at), y, height, turns, line };
}

/**
 * The same no further out than the box or the column that its line is in. What
 * is past the last letter of a text as the pages have it need not be spaces: it
 * may have been put in since, or have found no room in its box.
 */
export function heldIn(stand: Stand, box: MapBox | undefined): Stand {
  if (!box) return stand;
  const [begin] = endsOf(stand.line);
  const from = xAt(stand.line, begin);
  const columns = box.columns?.length ? box.columns : [[box.x, box.width] as [number, number]];
  const [left, width] =
    columns.find(([x, wide]) => from >= x - 0.5 && from <= x + wide + 0.5) ?? columns[0];
  const ends = stand.line.stops.map(([, x]) => x);
  // A letter that is printed further out than its box, as a tab may be, is still where it is.
  const least = Math.min(left, ...ends);
  const most = Math.max(left + width, ...ends);
  return { ...stand, x: Math.min(Math.max(stand.x, least), most) };
}

/** What of a line is between two places in its text, across the page: more than one stretch where it is read both ways. */
export function between(line: LettersLine, from: number, to: number): [x: number, width: number][] {
  const out: [number, number][] = [];
  const { stops } = line;
  for (let i = 0; i + 1 < stops.length; i++) {
    const [[a, x], [b, next]] = [stops[i], stops[i + 1]];
    if (a < from || b > to) continue;
    out.push([Math.min(x, next), Math.abs(next - x)]);
  }
  // Spaces at the end of a line that are not printed are marked a little past it.
  const [end, x] = last(line);
  if (to > end && from <= end) {
    const wide = Math.min(to - Math.max(from, end), 1) * line.space;
    out.push([backwards(line) ? x - wide : x, wide]);
  }
  out.sort((a, b) => a[0] - b[0]);
  const joined: [number, number][] = [];
  for (const [left, width] of out) {
    const before = joined[joined.length - 1];
    if (before && left <= before[0] + before[1] + 0.05)
      before[1] = Math.max(before[1], left + width - before[0]);
    else joined.push([left, width]);
  }
  return joined;
}
