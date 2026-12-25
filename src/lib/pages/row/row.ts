/**
 * The row of pages: which of them hang together, since they came of one that repeats, which can be
 * taken away and moved, and where to. Plain functions, tested on their own; what a change comes to
 * is worked out by the core (`crates/pages/src/tell/laying.rs`), and this only offers what it would
 * do. A page that follows the text has no place in the row, and stands among the others by its
 * letter.
 */

import type { Laying, PageLaid, PageMap, PageOf } from '$lib/api/pages';
import { opens, type Sides } from '../sides';
import { elementName, type About } from '../told';

/** The pages as they were made, each counted from 1. */
type Made = readonly PageOf[];

const laidOf = (pages: Made, n: number) => pages[n - 1]?.laid;
/** Whether a page has a place in a row: one left empty has none, nor has one that follows the text. */
const isInRow = (pages: Made, n: number) => {
  const laid = laidOf(pages, n);
  return !!laid && !laid.follows;
};

/** The next page of the same row, or the one before; nothing at its ends. */
export function beside(pages: Made, n: number, way: 1 | -1): number | null {
  let m = n + way;
  // Those that are left empty, or follow the text, stand between.
  while (m > 0 && m <= pages.length && !isInRow(pages, m)) m += way;
  return isInRow(pages, m) && pages[m - 1].on === pages[n - 1].on ? m : null;
}

/** Whether a page is one of the writer's own, that has its place in the row and does not come again. */
const isOwn = (laid: PageLaid | undefined) =>
  !!laid?.own && !!laid.once && !laid.repeats && !laid.follows;

/** The next page of the same row, or the one before, that is none of the writer's own. */
function pastOwn(pages: Made, n: number, way: 1 | -1): number | null {
  let m = beside(pages, n, way);
  while (m && isOwn(laidOf(pages, m))) m = beside(pages, m, way);
  return m;
}

/** Whether a page of the writer's own stands among those that came of one that repeats, which hang together all the same. */
function isAmong(pages: Made, n: number): boolean {
  if (!isOwn(laidOf(pages, n))) return false;
  const [before, after] = [pastOwn(pages, n, -1), pastOwn(pages, n, 1)];
  const [one, other] = [before && laidOf(pages, before), after && laidOf(pages, after)];
  return !!one && !!other && !!other.added && !!one.repeats && one.repeats === other.repeats;
}

/** The first and the last of the pages that hang together with one: all that came of one that repeats, or of two. */
export function spanOf(pages: Made, n: number, sides: Sides): [number, number] {
  const laid = laidOf(pages, n);
  if (!laid?.repeats) return [n, n];
  const same = (m: number | null): m is number => !!m && laidOf(pages, m)!.repeats === laid.repeats;
  let first = n;
  while (laidOf(pages, first)!.added) {
    const before = pastOwn(pages, first, -1);
    if (!same(before)) break;
    first = before;
  }
  const isTwo = laid.repeats === 'two';
  if (isTwo && (sides.single || !opens(first, sides))) {
    const before = beside(pages, first, -1);
    if (same(before) && !laidOf(pages, before)!.added) first = before;
  }
  let last = first;
  if (isTwo) {
    const second = beside(pages, first, 1);
    if (same(second)) last = second;
  }
  for (;;) {
    const next = pastOwn(pages, last, 1);
    if (!same(next) || !laidOf(pages, next)!.added) return [first, last];
    last = next;
  }
}

/**
 * What the text is called that goes on on a page and those that hang together with it: the element
 * whose pages they are, or the document, where its running text is on it; else what a box on it has,
 * by its map, that is on others of them too.
 */
export function runName(
  about: Pick<About, 'project' | 'at' | 'called' | 'boxed'>,
  pages: Made,
  n: number,
  map: Pick<PageMap, 'boxes'> | undefined,
): string {
  const page = pages[n - 1];
  const goesOn = (id: string) => {
    const [from, to] = about.boxed?.[id] ?? [n, n];
    return from < to;
  };
  const boxed = page.begins
    ? undefined
    : map?.boxes.find((box) => box.carries === 'element' && !box.same && goesOn(box.said ?? ''));
  return elementName(about, boxed?.said ?? page.on ?? about.at);
}

/**
 * Whether a page can be taken away. Only one that a text needs cannot: one that was added since the text goes on, one
 * left empty before what is to begin after it, and the only one of an element that has pages of its own.
 */
export function canGo(pages: Made, n: number): boolean {
  const laid = laidOf(pages, n);
  return !!laid && !laid.added && !laid.stays && (!!laid.once || !!laid.repeats);
}

/** Whether a page can be moved: one that has another of its row beside it, or that follows the text; of those that came of one that repeats the first. */
export function canMove(pages: Made, n: number, sides: Sides): boolean {
  const laid = laidOf(pages, n);
  if (!laid || laid.added) return false;
  if (laid.repeats === 'two' || laid.follows) return true;
  if (!laid.repeats && !laid.once) return false;
  const [first, last] = spanOf(pages, n, sides);
  for (let m = first + 1; m < last; m++) if (isOwn(laidOf(pages, m))) return true;
  return !!beside(pages, first, -1) || !!beside(pages, last, 1);
}

/** Whether a page that follows the text can stand right after one: after one that has a letter of the text, or one that follows it too. */
const canStandAfter = (pages: Made, n: number) => {
  const page = pages[n - 1];
  return !!page && (!!page.laid?.follows || !!page.begins);
};

/** Where a page that follows the text can be put: before which pages, or after the last (one past it); not where it stands. */
export function placesFollowing(pages: Made, n: number): number[] {
  const out: number[] = [];
  for (let to = 2; to <= pages.length + 1; to++)
    if (to !== n && to !== n + 1 && canStandAfter(pages, to - 1)) out.push(to);
  return out;
}

/** What moves a page to before the one before it, or to after the one after it, with those that hang together with it; nothing where it cannot be moved so. */
export function moveBy(pages: Made, n: number, way: 1 | -1, sides: Sides): Laying | null {
  if (!canMove(pages, n, sides)) return null;
  const move = (to: number): Laying => ({ do: 'move', count: 1, to });
  const { follows, repeats } = laidOf(pages, n)!;
  if (follows) {
    const places = placesFollowing(pages, n);
    const to = way < 0 ? places.findLast((to) => to < n) : places.find((to) => to > n);
    return to ? move(to) : null;
  }
  const [first, last] = spanOf(pages, n, sides);
  // Of two that repeat together the one is moved to the side of the other.
  if (repeats === 'two' && (n === first) === way > 0) return move(way > 0 ? n + 2 : n - 1);
  const next = beside(pages, way < 0 ? first : last, way);
  if (!next) return null;
  const [before, after] = spanOf(pages, next, sides);
  return move(way < 0 ? before : after + 1);
}

/** How a page is seen in the row: whether the program made it, whether it can be moved, and which others it hangs together with. */
export interface Seen {
  /** The program added it, since a text went on from the page that repeats. */
  added: boolean;
  /** It can be moved by hand. */
  moves: boolean;
  /** It is the one that repeats, and not one that came of it. */
  repeats: boolean;
  /** It hangs together with the page before it, and with the one after it. */
  before: boolean;
  after: boolean;
}

export function seenAs(pages: Made, n: number, sides: Sides): Seen {
  const laid = laidOf(pages, n);
  const joined = (a: number | null, b: number | null) => {
    if (a && b && (isAmong(pages, a) || isAmong(pages, b))) return true;
    const [one, other] = [a && laidOf(pages, a), b && laidOf(pages, b)];
    if (!one || !other || !one.repeats || one.repeats !== other.repeats) return false;
    return !!other.added || (one.repeats === 'two' && !one.added && opens(a!, sides));
  };
  const isOfRow = isInRow(pages, n);
  return {
    added: !!laid?.added,
    moves: canMove(pages, n, sides),
    repeats: !!laid?.repeats && !laid.added,
    before: isOfRow && joined(beside(pages, n, -1), n),
    after: isOfRow && joined(n, beside(pages, n, 1)),
  };
}
