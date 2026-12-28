/**
 * What lies under a point of a page, by the map of the page: one list, from
 * front to back, of the boxes there, each with the way into it, to the thing in
 * it, the line and the word (`pileAt`). Clicking, outlining, the menu of a right
 * click and going to the text read this and nothing else. What a click takes is
 * the first of it.
 *
 * What is in front is what is seen there. So the list has the boxes as they are
 * drawn, but for two things:
 *
 * - a box that has a text and none of its words there comes after those that
 *   have something: the text may stop short, or go round one of them;
 * - words are seen through a box that holds nothing, and come before it.
 */

import type {
  MapBox,
  MapCell,
  MapLine,
  MapSign,
  MapThing,
  MapWord,
  PageMap,
  Spot,
  TextPlace,
} from '$lib/api/pages';
import { sameWay } from '$lib/project/model/spots';
import { awayFrom, isOpen } from './shapes/runs';

/** A part of a page, in points from its top left corner. */
interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The words of a line that the program wrote and the writer did not: they came from no letter of the text. */
export const given = ([, , from, to]: readonly number[]) => from === 0 && to === 0;

/**
 * Where the number of a name stands on its page: the words at its beginning
 * that the program wrote, on its first line or on lines of their own over the
 * name. Nothing where it has none there.
 */
export function numberOf(thing: Pick<MapThing, 'lines'>): Rect | null {
  const words: Rect[] = [];
  for (const line of thing.lines ?? []) {
    const ours = line.words.findIndex((word) => !given(word));
    const there = ours < 0 ? line.words : line.words.slice(0, ours);
    words.push(...there.map(([x, width]) => ({ x, y: line.y, width, height: line.height })));
    if (ours >= 0) break;
  }
  if (!words.length) return null;
  const left = Math.min(...words.map((w) => w.x));
  const top = Math.min(...words.map((w) => w.y));
  const right = Math.max(...words.map((w) => w.x + w.width));
  const foot = Math.max(...words.map((w) => w.y + w.height));
  return { x: left, y: top, width: right - left, height: foot - top };
}

/** Where a small sign of a text stands on its page: in one place for each line that has some of it. */
export const signOn = ({ lines }: Pick<MapThing, 'lines'>, { on }: MapSign): Rect[] =>
  on.flatMap(([nth, from, to]) => {
    const line = lines?.[nth];
    const words = line?.words.slice(from, to) ?? [];
    if (!line || !words.length) return [];
    const left = Math.min(...words.map((word) => word[0]));
    const right = Math.max(...words.map((word) => word[0] + word[1]));
    return [{ x: left, y: line.y, width: right - left, height: line.height }];
  });

/** The small sign of a text that is right at a point; where a note is called among the first words of a paragraph, the number of that. */
export const signAt = (thing: MapThing, point: Point): MapSign | undefined =>
  thing.signs
    ?.filter((sign) => signOn(thing, sign).some((room) => inside(point, room)))
    .sort((a, b) => a.to - a.from - (b.to - b.from))[0];

/** The way inwards to what stands under a point, as far as there is anything. */
export interface Under {
  box: MapBox;
  /** The table that it is in, and the cell of that. */
  table?: MapThing;
  cell?: MapCell;
  /** The text or the other thing: none where a table has no words there. */
  thing?: MapThing;
  line?: MapLine;
  word?: MapWord;
  /** Where the point is on the page, were nothing turned: as what is in the thing is told of. */
  x?: number;
  y?: number;
}

interface Turned {
  x: number;
  y: number;
  width: number;
  height: number;
  turn?: number;
}

export type Point = [x: number, y: number];

/** A point as it would be were a thing not turned about its middle: what is in the thing is told of so. */
export function straight(p: Point, at: Turned): Point {
  if (!at.turn) return p;
  const a = (-at.turn * Math.PI) / 180;
  const [mx, my] = [at.x + at.width / 2, at.y + at.height / 2];
  const [dx, dy] = [p[0] - mx, p[1] - my];
  return [mx + dx * Math.cos(a) - dy * Math.sin(a), my + dx * Math.sin(a) + dy * Math.cos(a)];
}

/** Where a point of a thing that is told of so is seen, turned with that. */
export const turnedWith = (p: Point, at: Turned): Point =>
  at.turn ? straight(p, { ...at, turn: -at.turn }) : p;

export const inside = ([x, y]: Point, at: Rect) =>
  x >= at.x && x <= at.x + at.width && y >= at.y && y <= at.y + at.height;

/** How far a number lies outside a stretch; nought within it. */
export const off = (n: number, from: number, length: number) =>
  Math.max(0, from - n, n - (from + length));

/**
 * The line of a text at a point: the one that stands at its height, or
 * between two the nearest; where several do, as beside each other, the one
 * nearest to it. None over the first line and none under the last.
 */
function lineAt(lines: readonly MapLine[], [x, y]: Point): MapLine | undefined {
  let found: MapLine | undefined;
  let least = [Infinity, Infinity];
  let [top, foot] = [Infinity, -Infinity];
  for (const line of lines) {
    top = Math.min(top, line.y);
    foot = Math.max(foot, line.y + line.height);
    const away = [off(y, line.y, line.height), off(x, line.x, line.width)];
    if (away[0] < least[0] || (away[0] === least[0] && away[1] < least[1])) {
      found = line;
      least = away;
    }
  }
  return y >= top && y <= foot ? found : undefined;
}

/** The word of a line under a point, or the nearest. */
function wordAt(line: MapLine, x: number): MapWord | undefined {
  let found: MapWord | undefined;
  let least = Infinity;
  for (const word of line.words) {
    const away = off(x, word[0], word[1]);
    if (away < least) {
      found = word;
      least = away;
    }
  }
  return found;
}

export const samePlace = (a: TextPlace, b: TextPlace) =>
  a.element === b.element && sameWay(a.steps, b.steps);

/** So near the edge of a cell, in points, it is the line there that is pointed at, which is thinner than anyone can hit. */
const ON_LINE = 1.5;

/** Whether some words of a text stand here. */
const hasWords = (thing: MapThing) => !!thing.lines?.some((line) => line.words.length);

/**
 * The table that a thing of a box stands in, and the cell of that, told by the
 * steps of its place; nothing where it is in none. A note that is called in a
 * cell has the steps of that, and stands elsewhere.
 */
export function inTable(box: MapBox, thing: MapThing): { table: MapThing; cell: MapCell } | null {
  if (thing.kind === 'note') return null;
  const { element, steps } = thing.place;
  const n = steps.findIndex((step) => typeof step === 'object' && 'cell' in step);
  const step = steps[n];
  if (typeof step !== 'object' || !('cell' in step)) return null;
  const of = { element, steps: steps.slice(0, n) };
  const [row, number] = step.cell;
  // In two columns of a box there are two pieces of the table: it is in the one that it stands in.
  const [x, y] = [thing.x + thing.width / 2, thing.y + thing.height / 2];
  let found: { table: MapThing; cell: MapCell } | null = null;
  for (const table of box.things) {
    if (table.kind !== 'table' || !samePlace(table.place, of)) continue;
    const cell = table.cells?.find(({ at }) => at[0] === row && at[1] === number);
    if (cell && (!found || inside([x, y], cell))) found = { table, cell };
  }
  return found;
}

/** The way inwards from a thing at a point, the point being told of as if the thing were not turned. */
function inThing(box: MapBox, thing: MapThing, p: Point): Under {
  const line = lineAt(thing.lines ?? [], p);
  const word = line && wordAt(line, p[0]);
  return {
    box,
    ...inTable(box, thing),
    thing,
    x: p[0],
    y: p[1],
    ...(line ? { line } : {}),
    ...(word ? { word } : {}),
  };
}

/** So near a box that is thinner than this, as a line, it is under the pointer. */
const THIN = 3;

/** A box as large as it is to be hit: one that is thin, as a line, a little larger. */
const reach = (box: MapBox) => {
  const [wide, high] = [Math.max(0, THIN - box.width) / 2, Math.max(0, THIN - box.height) / 2];
  return {
    x: box.x - wide,
    y: box.y - high,
    width: box.width + 2 * wide,
    height: box.height + 2 * high,
  };
};

/**
 * What a box has right under a point: words; something else, which hides all
 * that is behind it, as an image, a table, or the edge of the box; nothing,
 * since there is nothing in the box at all; or a gap, as beside its words and
 * under the last of them.
 */
type Has = 'words' | 'thing' | 'nothing' | 'gap';

/** A box that lies at a point, with the way into it there: in a gap, to the nearest that is at that height. */
export interface Lies extends Under {
  has: Has;
}

/** How near the edge of a box a point is at that, in points; not from within the box of a name, whose text is pressed up to its edge. */
export interface Near {
  by: number;
  but?: string;
}

/** Whether a point is at the edge of a box; of a small one no more of it is that than leaves room for what is in it. */
function atEdge([x, y]: Point, box: MapBox, { by, but }: Near): boolean {
  const near = Math.min(by, box.width / 4, box.height / 4);
  const deep = Math.min(x - box.x, box.x + box.width - x, y - box.y, box.y + box.height - y);
  return deep >= -near && deep < (box.name === but ? 0 : near);
}

/** The way into a table at a point: a text in it, also beside its words, as anywhere; else the cell; and on the lines of it the table. */
function intoTable(box: MapBox, table: MapThing, q: Point, here: readonly At[]): Under {
  const text = here.findLast(
    ({ thing }) => hasWords(thing) && inTable(box, thing)?.table === table,
  );
  if (text) return inThing(box, text.thing, text.q);
  const cell = table.cells?.findLast(
    ({ x, y, width, height }) =>
      Math.min(q[0] - x, x + width - q[0], q[1] - y, y + height - q[1]) >= ON_LINE,
  );
  return { box, table, ...(cell ? { cell } : {}) };
}

/** So much of its height over a line and under it is of it too, where nothing else is: the room between two lines. */
const BETWEEN = 0.5;
const onLine = (q: Point, { x, y, width, height }: MapLine, room: number) =>
  inside(q, { x, y: y - room * height, width, height: (1 + 2 * room) * height });

/** Beside a text that is narrower than its box, as a quotation that is set in: the line at that height, or the table. */
function beside(box: MapBox, p: Point): Under | null {
  let nearest: Under | null = null;
  let least = Infinity;
  for (const thing of box.things) {
    const table = thing.kind === 'table';
    // Beside a table that is the table, and not what is in it.
    if (thing.turn || !(table || thing.lines?.length) || inTable(box, thing)) continue;
    const away = off(p[0], thing.x, thing.width);
    if (p[1] < thing.y || p[1] > thing.y + thing.height || away >= least) continue;
    const way: Under = table ? { box, table: thing } : inThing(box, thing, p);
    if (!table && !way.line) continue;
    nearest = way;
    least = away;
  }
  return nearest;
}

/** A thing of a box at a point, and the point as if the thing were not turned. */
type At = { thing: MapThing; q: Point };

/** Whether a line that was drawn is at a point: it is where it is seen, and not in all of the room that it has. */
export const isOnLine = (box: MapBox, [x, y]: Point, near = 0): boolean =>
  !!box.shape && awayFrom(box.shape, box, { x, y }) <= Math.max(near, THIN);

/** What a box has at a point; nothing where it is not there. */
function inBox(box: MapBox, point: Point, near: Near): Lies | null {
  const p = straight(point, box);
  if (isOpen(box.shape)) return isOnLine(box, p, near.by) ? { box, has: 'thing' } : null;
  if (atEdge(p, box, near)) return { box, has: 'thing' };
  if (!inside(p, reach(box))) return null;
  // What is in front is last. A text that goes round a picture has that within what it takes, and
  // what is said of the picture too: so it is there only where a line of it is, or nothing else.
  const here = box.things.flatMap((thing): At[] => {
    const q = straight(p, thing);
    return inside(q, thing) ? [{ thing, q }] : [];
  });
  const by = (room: number) =>
    here.findLast(
      ({ thing, q }) => !thing.lines || thing.lines.some((line) => onLine(q, line, room)),
    );
  const right = by(0) ?? by(BETWEEN);
  const found = right ?? here.at(-1);
  if (found?.thing.kind === 'table')
    return { ...intoTable(box, found.thing, found.q, here), has: 'thing' };
  if (found) {
    const way = inThing(box, found.thing, found.q);
    // The words of a table are of that, which hides what is behind it.
    const has = !right ? 'gap' : found.thing.lines && !way.table ? 'words' : 'thing';
    return { ...way, has };
  }
  if (!box.things.length) return { box, has: 'nothing' };
  return { ...(beside(box, p) ?? { box }), has: 'gap' };
}

/** All the boxes at a point, from front to back (see the head of this file). */
function pileOf(boxes: readonly MapBox[], point: Point, near: Near): Lies[] {
  const all = [...boxes].reverse().flatMap((box) => inBox(box, point, near) ?? []);
  const there = all.filter(({ has }) => has !== 'gap');
  const seen = there.findIndex(({ has }) => has !== 'nothing');
  if (there[seen]?.has === 'words') there.unshift(...there.splice(seen, 1));
  return [...there, ...all.filter(({ has }) => has === 'gap')];
}

/** At no edge: all of a box is for what is in it. */
const NOT_NEAR: Near = { by: 0 };

/**
 * All that lies at a point of a page, in points from its top left corner, from
 * front to back: the boxes, each with the way into it there. Nothing beside them.
 */
export const pileAt = (map: PageMap, x: number, y: number, near = NOT_NEAR): Lies[] =>
  pileOf(map.boxes, [x, y], near);

/** What is in front at a point of a page, with the way into it; nothing beside all boxes. */
export const under = (map: PageMap, x: number, y: number): Under | null =>
  pileAt(map, x, y)[0] ?? null;

/**
 * Where a point of a page is on the page that faces it, where what stands
 * there is of that page and reaches onto this one past the spine: something
 * of it right under the point, with nothing of this page's own there, which
 * is in front; or the box itself where no box of this page is there. So what
 * lies across both is taken on its own page, as the one thing it is,
 * wherever it is clicked. Nothing where the point is this page's.
 */
export function facingAt(
  map: PageMap,
  x: number,
  y: number,
): { page: number; x: number; y: number } | null {
  const facing = map.facing;
  if (!facing) return null;
  const there: Point = [x + facing.left, y];
  const [theirs] = pileOf(facing.boxes, there, NOT_NEAR);
  const [own] = pileAt(map, x, y);
  if (!theirs || (own && (own.has !== 'gap' || theirs.has === 'gap'))) return null;
  return { page: facing.page, x: there[0], y };
}

/**
 * The letters of the text that what is under a point came from: those of
 * the word, or of what it was made of; of a thing that is no text, as a
 * picture, the thing itself, which has no letters; of a cell with no words
 * in it the beginning of that. Nothing where no word and no such thing is, as
 * under the last line of a text.
 */
export function cameFrom(way: Under | null): { spot: Spot; to: number } | null {
  if (way?.table && !way.thing) {
    const { element, steps } = way.table.place;
    const into = way.cell ? [{ cell: way.cell.at }, { block: 0 }] : [];
    return { spot: { element, steps: [...steps, ...into], at: 0 }, to: 0 };
  }
  const thing = way?.thing;
  if (!thing) return null;
  if (way.word) return { spot: { ...thing.place, at: way.word[2] }, to: way.word[3] };
  return thing.lines ? null : { spot: { ...thing.place, at: 0 }, to: 0 };
}

/**
 * The first letter that stands at or under a height of a page, in the order the page is read; nothing where none does. None
 * of what is the same on every page, as a footer, which says of no page which it is.
 */
export function firstUnder(map: PageMap, y: number): Spot | null {
  // The running text before what stands beside it: a box that only carries something for the page is not what is read.
  const read = (box: MapBox) => box.carries === 'text';
  for (const boxes of [map.boxes.filter(read), map.boxes.filter((b) => !read(b) && !b.same)])
    for (const box of boxes)
      for (const thing of box.things) {
        // What is read of a table is what is in it.
        if (thing.y + thing.height <= y || thing.kind === 'table') continue;
        if (!thing.lines) return { ...thing.place, at: 0 };
        const line = thing.lines.find((l) => l.y + l.height > y && l.words.length);
        if (line) return { ...thing.place, at: Math.min(...line.words.map((w) => w[2])) };
      }
  return null;
}
