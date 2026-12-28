/**
 * What is taken of a page, and the way to it from outside in: the page, a box
 * on it, a paragraph or another thing in that, and a small sign of that, as the number of a note; and of a
 * paragraph that is written in, the words that are marked, the space between two, or the line that the
 * cursor is on. What stands in a table has the table and the cell before
 * it on its way. The first click takes the box that is in front, whatever it
 * is, the next goes a step further in (`inwards`), and in a text puts the cursor
 * there (`writing/`). The way in at the head of the panel leads out again. Plain functions over the map of a page
 * (`under.ts`), tested on their own; what is taken now is in
 * `taking.svelte.ts`.
 *
 * What is taken is told by what it is and by where in the writer's text it
 * came from, never by its number on the page, so that it is the same when
 * the pages have been made anew.
 */

import type {
  MapBox,
  MapCell,
  MapLine,
  MapSign,
  MapThing,
  MapWord,
  PageMap,
  TextPlace,
  LevelLook,
  KindOf,
} from '$lib/api/pages';
import { isMade } from '$lib/project/model/spots';
import {
  given,
  inside,
  inTable,
  numberOf,
  pileAt,
  samePlace,
  signAt,
  signOn,
  type Near,
  type Under,
} from './under';

/** Some letters of a text, from one place in it to another. */
export interface Stretch {
  from: number;
  to: number;
}
/** The letters of a text that a line or a space came from; of several that came from the same, as those of a citation, the `nth`. */
export interface Letters extends Stretch {
  nth: number;
}

/** A box by its name in the design; of several of one name, as notes beside their lines, the `nth`. */
export interface BoxOf {
  name: string;
  nth: number;
}

export interface ThingOf {
  kind: MapThing['kind'];
  place: TextPlace;
  style: string;
  /** Of a note that a citation made: where in the text of its place that stands. */
  cited?: number;
}

/**
 * Of a level or an other part of the document, by its id, what is taken: how
 * the number, the name, the first paragraph after the name, the text or the
 * entry in a contents of every element of it looks, whether any is of it or
 * not. `called` is what it is called, for showing.
 */
export interface LevelOf {
  id: string;
  look: LevelLook;
  called: string;
}

/**
 * The way to what is taken: the innermost that is there is what is taken.
 * `over` is more than a page: an element with pages of its own, or the whole
 * document; or a kind of paragraph or of words, how it looks wherever it is,
 * which is said of the whole document and of no place on the pages; or the
 * same of the number, the name or the first paragraph of a level.
 */
export interface Way {
  over?: 'document' | 'element' | 'kind' | 'level';
  /** Of an element that is taken, which. */
  element?: string;
  /** Of a kind that is taken, which. */
  kind?: KindOf;
  /** Of a level that is taken, which, and what of it. */
  level?: LevelOf;
  page: number;
  box?: BoxOf;
  table?: ThingOf;
  /** A cell of the table, by its row and its number there: the same wherever the table has it printed. */
  cell?: MapCell['at'];
  thing?: ThingOf;
  /** A small sign of a text, as the number of a note, by its style and the letters it came from: none of one that stands before it. */
  sign?: MapSign;
  line?: Letters;
  /** The words that are marked, however many, of one text. */
  word?: Stretch;
  space?: Letters;
}

export type Step =
  | 'document'
  | 'kind'
  | 'level'
  | 'element'
  | 'page'
  | 'box'
  | 'table'
  | 'cell'
  | 'thing'
  | 'sign'
  | 'line'
  | 'word'
  | 'space';

/** What of a way is taken: the innermost there is. */
export function stepOf(way: Way): Step {
  if (way.over) return way.over;
  const inmost = ['space', 'word', 'line', 'sign', 'thing', 'cell', 'table', 'box'] as const;
  return inmost.find((step) => way[step]) ?? 'page';
}

/**
 * A box that has a picture and nothing else, one of a text or an element that is no more than that: what is said of
 * pictures says nothing of how large that is.
 */
export const isPictureBox = (box: MapBox | undefined): boolean =>
  (box?.carries === 'figure' || (box?.carries === 'element' && box.things.length === 1)) &&
  box.things[0]?.kind === 'picture';

/** A way and all that it leads through, from the page inwards. */
function through(way: Way): Way[] {
  const { page, box, table, cell, thing, sign, line, word, space } = way;
  const out: Way[] = [{ page }];
  if (!box) return out;
  let last: Way = { page, box };
  out.push(last);
  const further = (step: Partial<Way>) => out.push((last = { ...last, ...step }));
  if (table) further({ table });
  if (table && cell) further({ cell });
  if (thing) further({ thing });
  if (thing && sign) further({ sign });
  if (thing && word) further({ word });
  if (thing && line) further({ line });
  if (thing && line && space) further({ space });
  return out;
}

/**
 * The path to what is taken, from the outermost in. From the page outwards
 * it goes on to the document only where nothing within the page is taken:
 * there it would only be long. `element` is the one whose pages these are,
 * where one has pages of its own.
 */
export function pathOf(way: Way, element?: string): Way[] {
  const { page } = way;
  const over: Way[] = [{ over: 'document', page }];
  if (way.over === 'kind' || way.over === 'level') return [...over, way];
  if (element) over.push({ over: 'element', element, page });
  if (way.over === 'document') return over.slice(0, 1);
  if (way.over === 'element') return over;
  const inner = through(way);
  return inner.length === 1 ? [...over, ...inner] : inner;
}

/** The table or the thing that is taken, or that what is taken is in: what stands in the writer's text. */
export const heldBy = ({ thing, table }: Way): ThingOf | undefined => thing ?? table;

const sameThing = (a: ThingOf, b: ThingOf) =>
  a.kind === b.kind && a.style === b.style && a.cited === b.cited && samePlace(a.place, b.place);
const sameCell = (a?: MapCell['at'], b?: MapCell['at']) =>
  a === b || (!!a && !!b && a[0] === b[0] && a[1] === b[1]);
const sameLetters = (a?: Stretch & { nth?: number }, b?: Stretch & { nth?: number }) =>
  a === b || (!!a && !!b && a.from === b.from && a.to === b.to && a.nth === b.nth);

const sameSign = (a?: MapSign, b?: MapSign) =>
  a === b || (!!a && !!b && a.style === b.style && a.from === b.from);

/** Whether two ways lead to the same. A thing is the same on every page it stands on, with its lines and its words, and a table with its cells. */
export function same(a: Way | null, b: Way | null): boolean {
  if (!a || !b) return a === b;
  if (stepOf(a) !== stepOf(b)) return false;
  if (a.over)
    return (
      a.element === b.element &&
      a.kind?.id === b.kind?.id &&
      a.level?.id === b.level?.id &&
      a.level?.look === b.level?.look
    );
  const sameBox = a.page === b.page && a.box?.name === b.box?.name && a.box?.nth === b.box?.nth;
  if (a.thing && b.thing)
    return (
      sameThing(a.thing, b.thing) &&
      // Each box prints a line of its own.
      (onwardAt(a.thing.place) === null || sameBox) &&
      sameSign(a.sign, b.sign) &&
      sameLetters(a.line, b.line) &&
      sameLetters(a.word, b.word) &&
      sameLetters(a.space, b.space)
    );
  if (a.table && b.table) return sameThing(a.table, b.table) && sameCell(a.cell, b.cell);
  return sameBox;
}

/**
 * What a click takes of the way to what is there: the box, whatever it is and
 * whatever it holds, or the page where no box is; and where something of that
 * way is taken already, what stands a step further in. So with a box taken a
 * click goes on to what is in it, and from one paragraph to another of the same
 * box at once. The innermost stays taken; no click takes less than a paragraph, but for a small sign in one.
 */
export function inwards(taken: Way | null, to: Way): Way {
  const ways = through(to);
  const before = taken && !taken.over ? through(taken) : [];
  const shared = ways.findLastIndex((way) => before.some((one) => same(one, way)));
  return ways[Math.min(ways.length - 1, Math.max(1, shared + 1))];
}

/** Which of the lines that a box prints itself a place is in, 0 where its text goes on and 1 where it comes from: they are in no element. Nothing where it is in none. */
export function onwardAt({ steps }: Pick<TextPlace, 'steps'>): number | null {
  const [step] = steps;
  return typeof step === 'object' && 'onward' in step ? step.onward : null;
}

/** Whether a way leads to a text that the writer writes in, and no further. */
export const isText = (way: Way | null): boolean =>
  !!way?.thing &&
  stepOf(way) === 'thing' &&
  ['text', 'note'].includes(way.thing.kind) &&
  way.thing.cited === undefined &&
  // Words beside a line are said of the line, and are no text by themselves.
  way.thing.style !== 'line-margin' &&
  (!!way.thing.place.element || onwardAt(way.thing.place) !== null) &&
  !isMade(way.thing.place.steps) &&
  !isNumber(way.thing.place);

/** Whether a small sign is the first words of a paragraph, which are the writer's own. */
export const isLead = ({ style }: MapSign): boolean => style === 'lead';

/** The same way, to a text itself where it leads to a small sign of that. */
export function outOfSign(way: Way): Way {
  const { sign: _, ...rest } = way;
  return rest;
}

/** What is left taken where what is within is let go of: of a text the cell or the box that it stands in; nothing of what is no text. */
export function holderOf(way: Way): Way | null {
  if (!way.thing || way.thing.kind === 'picture' || way.thing.kind === 'formula') return null;
  return through(way).findLast((one) => !one.thing) ?? null;
}

// ---- from a map ----

/** The number of one among those before it that are like it. */
function nthOf<T>(all: readonly T[], one: T, alike: (a: T, b: T) => boolean): number {
  let nth = 0;
  for (const other of all) {
    if (other === one) break;
    if (alike(other, one)) nth++;
  }
  return nth;
}

/** The letters that a line came from, from the first to the last. */
const reach = (line: MapLine): [number, number] => [
  Math.min(...line.words.map((w) => w[2])),
  Math.max(...line.words.map((w) => w[3])),
];
const alikeLines = (a: MapLine, b: MapLine) => {
  const [x, y] = [reach(a), reach(b)];
  return x[0] === y[0] && x[1] === y[1];
};
const lineOf = (thing: MapThing, line: MapLine): Letters => {
  const [from, to] = line.words.length ? reach(line) : [0, 0];
  return { from, to, nth: nthOf(thing.lines ?? [], line, alikeLines) };
};

/** The letters between two words that stand beside each other, whichever way the text runs. */
const betweenOf = (a: MapWord, b: MapWord): [number, number] => {
  const [first, second] = a[2] <= b[2] ? [a, b] : [b, a];
  return [first[3], Math.max(first[3], second[2])];
};
function spaceOf(line: MapLine, after: number): Letters {
  const pair = (i: number) => betweenOf(line.words[i], line.words[i + 1]);
  const [from, to] = pair(after);
  let nth = 0;
  for (let i = 0; i < after; i++) if (pair(i)[0] === from && pair(i)[1] === to) nth++;
  return { from, to, nth };
}

const boxOf = (map: PageMap, box: MapBox): BoxOf => ({
  name: box.name,
  nth: nthOf(map.boxes, box, (a, b) => a.name === b.name),
});

const isName = ({ steps }: TextPlace) => steps.length === 1 && steps[0] === 'name';
const isNumber = ({ steps }: TextPlace) => steps.length === 1 && steps[0] === 'number';

/** The number of a name, as it is taken where it stands with that: told by the place of a number, as one by itself is. */
const numberThing = ({ place, style }: MapThing): ThingOf => ({
  kind: 'text',
  place: { ...place, steps: ['number'] },
  style: `${style}-sign`,
});

function thingOf(thing: MapThing): ThingOf {
  const { kind, place, style } = thing;
  // A note that a citation made has the place of the paragraph that cites, and all its words that of the citation.
  const last = place.steps.at(-1);
  const own = typeof last === 'object' && 'note' in last;
  const cited = kind === 'note' && !own ? thing.lines?.[0]?.words[0]?.[2] : undefined;
  return { kind, place, style, ...(cited === undefined ? {} : { cited }) };
}

/** A page, as far as it must be known to tell what is on it: its size in points, and the element whose page it is. */
export interface PageSize {
  width: number;
  height: number;
  on?: string;
}

/** A room on a page, in points from its top left corner. */
export interface Room {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A part of a page, and what it is turned about, the outermost first. */
export interface Area extends Room {
  turns?: { x: number; y: number; by: number }[];
  /** Of a text that begins or ends on a line with another, as a note after a note: its lines, from the first to the last. The rest of the room is not all of it. */
  lines?: Room[];
}

/** The way to a box of a page. */
export const wayOf = (map: PageMap, box: MapBox): Way => ({
  page: map.number,
  box: boxOf(map, box),
});

/** The way to a box of a page, and to what lies at a point in it, as far in as there is anything. */
function wayTo(map: PageMap, { box, table, cell, thing, word, x = 0, y = 0 }: Under): Way {
  const way = wayOf(map, box);
  if (table) way.table = thingOf(table);
  if (cell) way.cell = cell.at;
  if (!thing) return way;
  way.thing = thingOf(thing);
  // The number of a name, where it stands with that, is taken by itself.
  const number = word && given(word) && isName(thing.place) ? numberOf(thing) : null;
  if (number && inside([x, y], number)) way.thing = numberThing(thing);
  const sign = signAt(thing, [x, y]);
  if (sign) way.sign = sign;
  return way;
}

/** The way to a text on a page by its place; of one that stands there in several boxes, in that of a name. Nothing where it is not there. */
export function wayInto(map: PageMap, place: TextPlace, name?: string): Way | null {
  let found: Way | null = null;
  for (const box of map.boxes) {
    const thing = box.things.find((one) => one.lines && samePlace(one.place, place));
    if (!thing) continue;
    found = wayTo(map, { box, ...inTable(box, thing), thing });
    if (!name || box.name === name) break;
  }
  return found;
}

/** The way to an image, a table or an equation on a page by its place in its text; nothing where it is not there. */
export function wayToThing(map: PageMap, place: TextPlace): Way | null {
  for (const box of map.boxes) {
    const thing = box.things.find((one) => !one.lines && samePlace(one.place, place));
    if (thing)
      return wayTo(
        map,
        thing.kind === 'table' ? { box, table: thing } : { box, ...inTable(box, thing), thing },
      );
  }
  return null;
}

/** The way to the line of a text that stands at a height of its page; `way` leads to the text. */
export function wayToLine(map: PageMap, way: Way, y: number): Way | null {
  for (const box of map.boxes)
    for (const thing of box.things) {
      if (box.name !== way.box?.name || !way.thing || !sameThing(thingOf(thing), way.thing))
        continue;
      const line = thing.lines?.find((one) => Math.abs(one.y - y) < 0.5);
      if (line) return { ...way, word: undefined, space: undefined, line: lineOf(thing, line) };
    }
  return null;
}

/**
 * The way to the space between two words, where that and nothing else is from
 * one place in a text to another; `way` leads to the text.
 */
export function wayToSpace(map: PageMap, way: Way, { from, to }: Stretch): Way | null {
  for (const box of map.boxes)
    for (const thing of box.things) {
      if (box.name !== way.box?.name || !way.thing || !sameThing(thingOf(thing), way.thing))
        continue;
      for (const line of thing.lines ?? [])
        for (let i = 0; i + 1 < line.words.length; i++) {
          const [a, b] = betweenOf(line.words[i], line.words[i + 1]);
          if (a !== from || b !== to || a === b) continue;
          const { word: _, ...rest } = way;
          return { ...rest, line: lineOf(thing, line), space: spaceOf(line, i) };
        }
    }
  return null;
}

/**
 * The ways to all that lies at a point of a page, from front to back, each as
 * far in as there is anything, and last that to the page. `near` is how near an
 * edge is at the point.
 */
export const waysAt = (map: PageMap, x: number, y: number, near?: Near): Way[] => [
  ...pileAt(map, x, y, near).map((lies) => wayTo(map, lies)),
  { page: map.number },
];

/** What stands on a page of what a way leads to: the box, the thing, the line and the words, each as the map tells of it. */
export interface There {
  area: Area;
  box?: MapBox;
  /** Of a table and of a cell, the table. */
  thing?: MapThing;
  cell?: MapCell;
  line?: MapLine;
}

type Turned = { x: number; y: number; width: number; height: number; turn?: number };
const turnsOf = (...of: Turned[]) => {
  const turns = of
    .filter((one) => one.turn)
    .map((one) => ({ x: one.x + one.width / 2, y: one.y + one.height / 2, by: one.turn! }));
  return turns.length ? { turns } : {};
};
const plain = ({ x, y, width, height }: Turned) => ({ x, y, width, height });

/**
 * Where what a way leads to stands on a page: in several places where it
 * stands in two columns, or is printed more than once; nowhere where it is
 * not on that page. What of the page that faces it reaches onto it is there
 * too, where it stands on this one: what lies across both is marked on both.
 */
export function thereOn(way: Way, map: PageMap, page: PageSize): There[] {
  const own = thereOnOwn(way, map, page);
  const facing = map.facing;
  if (!facing || way.over || !way.box) return own;
  const theirs = { ...map, number: facing.page, boxes: facing.boxes, facing: undefined };
  const moved = (area: Area): Area => ({
    ...area,
    x: area.x - facing.left,
    ...(area.turns
      ? { turns: area.turns.map((turn) => ({ ...turn, x: turn.x - facing.left })) }
      : {}),
    ...(area.lines
      ? { lines: area.lines.map((line) => ({ ...line, x: line.x - facing.left })) }
      : {}),
  });
  return [
    ...own,
    ...thereOnOwn(way, theirs, page).map((there) => ({ ...there, area: moved(there.area) })),
  ];
}

function thereOnOwn(way: Way, map: PageMap, page: PageSize): There[] {
  const whole: Area = { x: 0, y: 0, width: page.width, height: page.height };
  // A kind and a level stand in no one place: nothing is marked of them.
  if (way.over === 'kind' || way.over === 'level') return [];
  if (way.over) return way.over === 'document' || page.on === way.element ? [{ area: whole }] : [];
  if (!way.box) return way.page === map.number ? [{ area: whole }] : [];
  const held = heldBy(way);
  if (!held) {
    if (way.page !== map.number) return [];
    const box = map.boxes.filter((b) => b.name === way.box!.name)[way.box.nth];
    return box ? [{ area: { ...plain(box), ...turnsOf(box) }, box }] : [];
  }
  const out: There[] = [];
  // A number that stands with its name is where that has it, and is no thing of the map.
  const all = map.boxes.flatMap((box) => box.things);
  const withName = isNumber(held.place) && !all.some((thing) => sameThing(thingOf(thing), held));
  for (const box of map.boxes)
    for (const thing of box.things) {
      const turns = turnsOf(box, thing);
      if (withName && isName(thing.place) && thing.place.element === held.place.element) {
        const number = numberOf(thing);
        if (number) out.push({ area: { ...number, ...turns }, box, thing });
        continue;
      }
      if (!sameThing(thingOf(thing), held)) continue;
      if (way.cell && !way.thing) {
        const cell = thing.cells?.find(({ at }) => sameCell(at, way.cell));
        if (cell) out.push({ area: { ...plain(cell), ...turns }, box, thing, cell });
        continue;
      }
      if (way.word) {
        for (const line of thing.lines ?? []) {
          const area = stretchOn(line, way.word);
          if (area) out.push({ box, thing, line, area: { ...area, ...turns } });
        }
        continue;
      }
      if (way.sign) {
        const sign = thing.signs?.find((one) => sameSign(one, way.sign));
        for (const area of sign ? signOn(thing, sign) : [])
          out.push({ area: { ...area, ...turns }, box, thing });
        continue;
      }
      if (!way.line) {
        const lines = linesAmong(thing, box.things);
        out.push({ area: { ...plain(thing), ...turns, ...(lines && { lines }) }, box, thing });
        continue;
      }
      const line = lineFrom(thing, way);
      if (!line) continue;
      const { x, y, width, height } = line;
      const there = { box, thing, line };
      if (way.space) {
        const { from, to, nth } = way.space;
        const pairs = line.words.flatMap((_, i) => (i + 1 < line.words.length ? [i] : []));
        const after = pairs.filter((i) => {
          const of = betweenOf(line.words[i], line.words[i + 1]);
          return of[0] === from && of[1] === to;
        })[nth];
        if (after === undefined) continue;
        const [left, right] = [line.words[after], line.words[after + 1]];
        const start = left[0] + left[1];
        const area = { x: start, y, width: Math.max(0, right[0] - start), height, ...turns };
        out.push({ ...there, area });
      } else out.push({ ...there, area: { x, y, width, height, ...turns } });
    }
  return out;
}

/** Two lines whose letters stand at one height, but for what is lost as that is told. */
const ON_ONE = 0.05;
const level = (a: MapLine, b: MapLine) => Math.abs(a.base - b.base) < ON_ONE;

/**
 * The lines of a text that goes over more than one, where another of the same box stands on its first or its last: beside
 * its words, and in the room that it takes. Nothing of a text that has its lines for itself, nor of one on a single line,
 * whose room is told as no more than its own.
 */
function linesAmong(thing: MapThing, all: readonly MapThing[]): Room[] | undefined {
  const lines = thing.lines ?? [];
  const [first, last] = [lines[0], lines[lines.length - 1]];
  // What is turned by itself is told of as if it were not, and says nothing of what it stands beside.
  if (!first || level(first, last) || thing.turn) return undefined;
  const beside = (line: MapLine | undefined) =>
    !!line &&
    (level(line, first) || level(line, last)) &&
    line.x > thing.x - ON_ONE &&
    line.x + line.width < thing.x + thing.width + ON_ONE;
  if (!all.some((one) => one !== thing && (beside(one.lines?.[0]) || beside(one.lines?.at(-1)))))
    return undefined;
  const rooms: Room[] = [];
  lines.forEach((line, n) => {
    const { x, y, width, height } = line;
    const before = rooms[rooms.length - 1];
    // On both sides of an image that it goes round there are two at one height.
    if (before && level(line, lines[n - 1])) {
      const right = Math.max(before.x + before.width, x + width);
      before.x = Math.min(before.x, x);
      before.width = right - before.x;
    } else rooms.push({ x, y, width, height });
  });
  return rooms;
}

/** Where some letters of a text stand on a line of it, from the first of them there to the last; nothing where none do. */
function stretchOn(line: MapLine, { from, to }: Stretch): Area | null {
  const words = line.words.filter((word) => !given(word) && word[2] < to && word[3] > from);
  if (!words.length) return null;
  // As far into a word as the letter is among those of it.
  const far = ([x, width, a, b]: MapWord, at: number) =>
    x + width * Math.max(0, Math.min(1, (at - a) / Math.max(1, b - a)));
  const ends = words.flatMap((word) => [far(word, from), far(word, to)]);
  const [left, right] = [Math.min(...ends), Math.max(...ends)];
  return { x: left, y: line.y, width: right - left, height: line.height };
}

/**
 * The line that is meant: the one of those letters, or, where the paragraph
 * has been set again and no line has the same, the one on which
 * the space that is taken, or else the first letter of the line, has come to
 * stand.
 */
function lineFrom(thing: MapThing, { line: of, space }: Way): MapLine | undefined {
  if (!of) return undefined;
  const lines = thing.lines ?? [];
  const alike = lines.filter((line) => {
    if (!line.words.length) return false;
    const [from, to] = reach(line);
    return from === of.from && to === of.to;
  });
  if (alike[of.nth]) return alike[of.nth];
  const has = (at: number) => (line: MapLine) =>
    line.words.some((w) => w[2] <= at && at < Math.max(w[3], w[2] + 1));
  // Before a space stands the word that ends where it begins.
  return lines.find(has(space ? space.from - 1 : of.from));
}

/**
 * The same way in pages that have been made anew, with the lines as they now
 * are; nothing where it leads nowhere on this page.
 */
export function renewed(way: Way, map: PageMap, page: PageSize): Way | null {
  // Of a space that a line now ends at, the line; and so on outwards.
  const least = way.thing ? 'thing' : stepOf(way);
  for (const one of way.over ? [way] : through(way).reverse()) {
    const at: Way = { ...one, page: map.number };
    // Found again on its own page, and not where it reaches onto another.
    const there = thereOnOwn(at, map, page)[0];
    if (there) {
      if (there.box) at.box = boxOf(map, there.box);
      if (at.line && there.thing && there.line) at.line = lineOf(there.thing, there.line);
      if (at.sign) at.sign = there.thing?.signs?.find((one) => sameSign(one, at.sign));
      return at;
    }
    if (stepOf(one) === least) break;
  }
  return null;
}

/**
 * What the program made of an element, as an entry in a contents, has no other place than its number among them, which is
 * another where one more or one less is made: then it is the nearest that is alike. Nothing of any other.
 */
export function madeAnew({ thing, over }: Way, map: PageMap): Way | null {
  const nth = ({ steps }: TextPlace) =>
    steps.length === 1 && isMade(steps) ? (steps[0] as { made: number }).made : null;
  const was = thing && !over ? nth(thing.place) : null;
  if (!thing || was === null) return null;
  const all = map.boxes.flatMap((box) => box.things.map((one) => ({ box, one })));
  const far = ({ one }: (typeof all)[number]) => Math.abs((nth(one.place) ?? Infinity) - was);
  const alike = all
    .filter(({ one }) => one.place.element === thing.place.element && one.style === thing.style)
    .filter((one) => Number.isFinite(far(one)))
    .sort((a, b) => far(a) - far(b))[0];
  if (!alike) return null;
  const { place, kind, style } = alike.one;
  return { page: map.number, box: boxOf(map, alike.box), thing: { place, kind, style } };
}
