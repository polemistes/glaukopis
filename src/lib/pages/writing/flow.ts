/**
 * The lines of a page in the order that the text runs, for the cursor to go
 * from one to the next: down and up by where they stand, column after column
 * and box after box; and which text comes before another and after it. Plain
 * functions over the map of a page.
 */

import type { MapBox, MapLine, MapThing, PageMap, TextPlace } from '$lib/api/pages';
import { isMade } from '$lib/project/model/spots';
import { onwardAt } from '../ways';

/** A line that can be written in, with what it stands in. */
export interface Row {
  box: MapBox;
  /** The column of the box, from its left edge. */
  column: number;
  thing: MapThing;
  line: MapLine;
}

/**
 * What flows through a box, by which others with the same are known: the text
 * of the document, or that of an element. What a box says by itself, as a name,
 * goes on in no other.
 */
export function flowIn(box: MapBox): string {
  switch (box.carries) {
    case 'text':
      return 'text';
    case 'element':
      return `element ${box.said ?? ''}`;
    default:
      return `box ${box.name}`;
  }
}

/** Whether a thing on the pages is a text of the writer's that the cursor can go into: a note is written by itself, and what the program makes is no text. */
export const isWritten = ({ kind, place, lines }: MapThing): boolean =>
  kind === 'text' &&
  !!lines &&
  !!place.element &&
  !isMade(place.steps) &&
  place.steps[0] !== 'number';

/** A line that a box prints itself flows nowhere: it is a text alone, in its own box. */
export const flowOfLine = (onward: number, box: string) => `line ${onward} ${box}`;

/** The column of a box that something stands in, by where it begins: that whose left edge is nearest before it. */
function columnOf(box: MapBox, x: number): number {
  const columns = box.columns ?? [];
  let found = box.x;
  for (const [left] of columns) if (left <= x + 1) found = left;
  return columns.length ? found : box.x;
}

/** The lines of a page that something flows through, in the order that it does. */
export function rowsOf(map: PageMap, flow: string): Row[] {
  const out: Row[] = [];
  for (const box of map.boxes)
    for (const thing of box.things) {
      const onward = onwardAt(thing.place);
      const goes = onward === null ? flowIn(box) : flowOfLine(onward, box.name);
      if (goes === flow && (onward !== null || isWritten(thing)))
        for (const line of thing.lines ?? [])
          out.push({ box, column: columnOf(box, thing.x), thing, line });
    }
  return out;
}

const middle = ({ line }: Row) => line.y + line.height / 2;
const offFrom = (x: number, { line }: Row) => Math.max(0, line.x - x, x - line.x - line.width);

/** Of some lines the highest or the lowest, of those that stand beside each other there the one nearest to so far across. */
function edgeOf(rows: readonly Row[], way: 1 | -1, x: number): Row | null {
  let edge: Row | null = null;
  for (const row of rows) if (!edge || way * (middle(row) - middle(edge)) < 0) edge = row;
  if (!edge) return null;
  const at = edge;
  const beside = rows.filter((row) => Math.abs(middle(row) - middle(at)) < at.line.height / 2);
  return beside.reduce((best, row) => (offFrom(x, row) < offFrom(x, best) ? row : best));
}

const sameColumn = (a: Row, b: Row) => a.box === b.box && a.column === b.column;

/** Where the cursor is among the lines: by the text and the height of its line. */
export function rowAt(
  rows: readonly Row[],
  { box, y, x }: { box: string; y: number; x: number },
): Row | null {
  const here = rows.filter((row) => row.box.name === box);
  let best: Row | null = null;
  let least = Infinity;
  for (const row of here) {
    const off = Math.abs(row.line.y - y) * 100 + offFrom(x, row);
    if (off < least) [best, least] = [row, off];
  }
  return best;
}

/**
 * The line under one, or over it: in the same column; and past the last of
 * that, the first of the next. `goal` is how far from the left edge of its
 * column the cursor is to be. Nothing where the page has no more.
 */
export function rowBy(rows: readonly Row[], from: Row, way: 1 | -1, goal: number): Row | null {
  const here = rows.filter((row) => sameColumn(row, from));
  const beyond = here.filter((row) => way * (middle(row) - middle(from)) > from.line.height / 2);
  const next = edgeOf(beyond, way, from.column + goal);
  if (next) return next;
  const columns = rows.filter((row, i) => rows.findIndex((one) => sameColumn(one, row)) === i);
  const other = columns[columns.findIndex((row) => sameColumn(row, from)) + way];
  return other
    ? firstBy(
        rows.filter((row) => sameColumn(row, other)),
        way,
        goal,
      )
    : null;
}

/** The first line of a page that is come to from the page before, or the last from the one after. */
export function firstBy(rows: readonly Row[], way: 1 | -1, goal: number): Row | null {
  const at = way > 0 ? rows[0] : rows[rows.length - 1];
  if (!at) return null;
  return edgeOf(
    rows.filter((row) => sameColumn(row, at)),
    way,
    at.column + goal,
  );
}

/** A line that a box prints itself, in no element: which of the two it is, and the name of the box. */
export interface LineOf {
  element: null;
  part: 'line';
  onward: number;
  box: string;
}
/** What is written in an editor of its own: a name or a text of an element, or a line that a box prints itself. */
export type PartOf = { element: string; part: 'title' | 'body' } | LineOf;

/** The part that a place is in; `box` is the name of the box that it stands in there. */
export function partOf(place: TextPlace, box = ''): PartOf | null {
  const { element, steps } = place;
  if (element) return { element, part: steps[0] === 'name' ? 'title' : 'body' };
  const onward = onwardAt(place);
  return onward === null ? null : { element: null, part: 'line', onward, box };
}
export const isLine = (part: PartOf | null): part is LineOf => part?.part === 'line';
export const samePart = (a: PartOf | null, b: PartOf | null): boolean =>
  isLine(a) && isLine(b)
    ? a.onward === b.onward && a.box === b.box
    : a?.element === b?.element && a?.part === b?.part;

/**
 * The next name or text that flows after a part, on the lines given, or the one
 * before it; nothing where the lines have none, as where the page ends with
 * it. `seen` is whether the part itself was found among the lines.
 */
export function partBy(
  rows: readonly Row[],
  from: PartOf,
  way: 1 | -1,
): { next: Row | null; seen: boolean } {
  const all = way > 0 ? rows : [...rows].reverse();
  const at = all.findLastIndex((row) => samePart(partOf(row.thing.place), from));
  return { next: at < 0 ? null : (all[at + 1] ?? null), seen: at >= 0 };
}
