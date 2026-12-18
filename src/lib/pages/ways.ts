/**
 * What is taken of a page, and the way to it from outside in (the plan of
 * the new typesetting, step 9): the page, a box on it, a paragraph or
 * another thing in that, a line of it, a word or the space between two. What
 * stands in a table has the table and the cell before it on its way. The
 * first click takes the thing, the next goes a step further in, and the path
 * over the bar leads out again. Plain functions over the map of a page
 * (`under.ts`), tested on their own; what is taken now is in
 * `taking.svelte.ts`.
 *
 * What is taken is told by what it is and by where in the writer's text it
 * came from, never by its number on the page, so that it is the same when
 * the pages have been made anew.
 */

import type {
  Margin,
  MapBox,
  MapCell,
  MapLine,
  MapThing,
  MapWord,
  PageMap,
  TextPlace,
} from '$lib/api/pages';
import type { KindFamily } from '$lib/api/documents';
import type { LevelLook } from '$lib/api/pages';
import { given, numberOf, samePlace, spaceAt, under } from './under';

/** The letters of a text that a line or a word came from; of several that came from the same, as all the words of a citation, the `nth`. */
export interface Letters {
  from: number;
  to: number;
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

/** A kind of paragraph or of words, of those that come with Glaukopis or of the writer's own, by its id. */
export interface KindOf {
  id: string;
  family: KindFamily;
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
  margin?: Margin;
  box?: BoxOf;
  table?: ThingOf;
  /** A cell of the table, by its row and its number there: the same wherever the table has it printed. */
  cell?: MapCell['at'];
  thing?: ThingOf;
  line?: Letters;
  word?: Letters;
  space?: Letters;
  /** The box holds an image, a table or a formula by itself: a click takes the box first, and the next what is in it. */
  boxFirst?: boolean;
}

export type Step =
  | 'document'
  | 'kind'
  | 'level'
  | 'element'
  | 'page'
  | 'margin'
  | 'box'
  | 'table'
  | 'cell'
  | 'thing'
  | 'line'
  | 'word'
  | 'space';

/** What of a way is taken: the innermost there is. */
export function stepOf(way: Way): Step {
  if (way.over) return way.over;
  const inwards = ['space', 'word', 'line', 'thing', 'cell', 'table', 'box', 'margin'] as const;
  return inwards.find((step) => way[step]) ?? 'page';
}

/** A box whose words print the number of the page: what is said there is the numbers of pages. */
export const isNumberBox = (box: MapBox | undefined): boolean =>
  box?.carries === 'words' && !!box.said?.includes('{page}');

/** A box that has a picture of the document and nothing else: what is said of pictures says nothing of how large that is. */
export const isPictureBox = (box: MapBox | undefined): boolean =>
  box?.carries === 'figure' && box.things[0]?.kind === 'picture';

/** A way and all that it leads through, from the page inwards. */
function through(way: Way): Way[] {
  const { page, margin, box, table, cell, thing, line, word, space } = way;
  const out: Way[] = [{ page }];
  if (margin) out.push({ page, margin });
  if (!box) return out;
  let last: Way = { page, box };
  out.push(last);
  const further = (step: Partial<Way>) => out.push((last = { ...last, ...step }));
  if (table) further({ table });
  if (table && cell) further({ cell });
  if (thing) further({ thing });
  if (thing && line) further({ line });
  if (thing && line && word) further({ word });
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
const sameLetters = (a?: Letters, b?: Letters) =>
  a === b || (!!a && !!b && a.from === b.from && a.to === b.to && a.nth === b.nth);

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
  if (a.thing && b.thing)
    return (
      sameThing(a.thing, b.thing) &&
      sameLetters(a.line, b.line) &&
      sameLetters(a.word, b.word) &&
      sameLetters(a.space, b.space)
    );
  if (a.table && b.table) return sameThing(a.table, b.table) && sameCell(a.cell, b.cell);
  return (
    a.page === b.page &&
    a.margin === b.margin &&
    a.box?.name === b.box?.name &&
    a.box?.nth === b.box?.nth
  );
}

/**
 * What a click takes: where nothing under the pointer is taken yet, the
 * thing there, or else the box or the margin; where something is, what
 * stands a step further in. So a click on another line of a paragraph of
 * which a line is taken takes that line, and one on another paragraph the
 * paragraph. The innermost stays taken.
 */
export function inwards(taken: Way | null, to: Way): Way {
  const ways = through(to);
  // Pages and boxes are taken by the path, or where there is nothing in them, or where they hold an image by itself.
  const first = to.boxFirst ? ways.findIndex((way) => way.box) : ways.findIndex((way) => way.thing);
  const least = first < 0 ? ways.length - 1 : first;
  let next = 0;
  if (taken && !taken.over) {
    const before = through(taken);
    const shared = ways.findLastIndex((way) => before.some((b) => same(b, way)));
    next = shared + 1;
  }
  return ways[Math.min(ways.length - 1, Math.max(least, next))];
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

const alikeWords = (a: MapWord, b: MapWord) => a[2] === b[2] && a[3] === b[3];

const wordOf = (line: MapLine, word: MapWord): Letters => ({
  from: word[2],
  to: word[3],
  nth: nthOf(line.words, word, alikeWords),
});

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

/** A part of a page, in points from its top left corner, and what it is turned about, the outermost first. */
export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
  turns?: { x: number; y: number; by: number }[];
}

/** Where a margin is on a page: from its one edge to the other. */
function marginArea(map: PageMap, page: PageSize, margin: Margin): Area | null {
  const wide = map.margins?.[margin];
  if (!wide || wide <= 0) return null;
  const { width, height } = page;
  if (margin === 'top') return { x: 0, y: 0, width, height: wide };
  if (margin === 'foot') return { x: 0, y: height - wide, width, height: wide };
  const atLeft = (margin === 'inner') !== map.left;
  return { x: atLeft ? 0 : width - wide, y: 0, width: wide, height };
}

/** The margin at a point, of the corners that at the side; none within them. */
function marginAt(map: PageMap, page: PageSize, x: number, y: number): Margin | undefined {
  return (['inner', 'outer', 'top', 'foot'] as const).find((margin) => {
    const at = marginArea(map, page, margin);
    return at && x >= at.x && x <= at.x + at.width && y >= at.y && y <= at.y + at.height;
  });
}

/** The whole way to what stands under a point of a page, as far in as there is anything. */
export function wayAt(map: PageMap, page: PageSize, x: number, y: number): Way {
  const found = under(map, x, y);
  if (!found) {
    const margin = marginAt(map, page, x, y);
    return { page: map.number, ...(margin ? { margin } : {}) };
  }
  const { box, table, cell, thing, line, word } = found;
  const way: Way = { page: map.number, box: boxOf(map, box) };
  if (box.carries === 'image' || box.carries === 'figure') way.boxFirst = true;
  if (table) way.table = thingOf(table);
  if (cell) way.cell = cell.at;
  if (!thing) return way;
  way.thing = thingOf(thing);
  // The number of a name, where it stands with that, is taken by itself.
  if (word && given(word) && isName(thing.place)) {
    const number = numberOf(thing);
    if (
      number &&
      x >= number.x &&
      x <= number.x + number.width &&
      y >= number.y &&
      y <= number.y + number.height
    ) {
      way.thing = numberThing(thing);
      return way;
    }
  }
  if (!line || !word) return way;
  way.line = lineOf(thing, line);
  const after = spaceAt(line, found.x ?? x);
  if (after === null) way.word = wordOf(line, word);
  else way.space = spaceOf(line, after);
  return way;
}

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
  if (!facing || way.over || way.margin || !way.box) return own;
  const theirs = { ...map, number: facing.page, boxes: facing.boxes, facing: undefined };
  const moved = (area: Area): Area => ({
    ...area,
    x: area.x - facing.left,
    ...(area.turns
      ? { turns: area.turns.map((turn) => ({ ...turn, x: turn.x - facing.left })) }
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
  if (way.margin) {
    const area = way.page === map.number ? marginArea(map, page, way.margin) : null;
    return area ? [{ area }] : [];
  }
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
      if (!way.line) {
        out.push({ area: { ...plain(thing), ...turns }, box, thing });
        continue;
      }
      const line = lineFrom(thing, way);
      if (!line) continue;
      const { x, y, width, height } = line;
      const there = { box, thing, line };
      if (way.word) {
        const word = line.words.filter((w) => w[2] === way.word!.from && w[3] === way.word!.to)[
          way.word.nth
        ];
        if (word) out.push({ ...there, area: { x: word[0], y, width: word[1], height, ...turns } });
      } else if (way.space) {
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

/**
 * The line that is meant: the one of those letters, or, where the paragraph
 * has been set again and no line has the same, the one on which the word or
 * the space that is taken, or else the first letter of the line, has come to
 * stand.
 */
function lineFrom(thing: MapThing, { line: of, word, space }: Way): MapLine | undefined {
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
  return lines.find(has(word ? word.from : space ? space.from - 1 : of.from));
}

/**
 * The same way in pages that have been made anew, with the lines as they now
 * are; nothing where it leads nowhere on this page.
 */
export function renewed(way: Way, map: PageMap, page: PageSize): Way | null {
  // Of a word that is now divided, or a space that a line now ends at, the line; and so on outwards.
  const least = way.thing ? 'thing' : stepOf(way);
  for (const one of way.over ? [way] : through(way).reverse()) {
    const at: Way = { ...one, page: map.number };
    // Found again on its own page, and not where it reaches onto another.
    const there = thereOnOwn(at, map, page)[0];
    if (there) {
      if (there.box) at.box = boxOf(map, there.box);
      if (there.thing && there.line) at.line = lineOf(there.thing, there.line);
      return at;
    }
    if (stepOf(one) === least) break;
  }
  return null;
}
