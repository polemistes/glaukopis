/**
 * The numbers along a text (`$lib/numberings/`) as the map of a page tells of them: which is at a point, what it is to the menu,
 * the field and the drag that the text has too, and at which line one that is dragged would come to stand. Plain functions over
 * a map and a project, in points from the top left corner of the page.
 */

import type {
  LettersLine,
  MapBox,
  MapLine,
  MapNumber,
  MapThing,
  MapWord,
  PageMap,
  Spot,
} from '$lib/api/pages';
import { numbersOfTexts } from '$lib/numberings/counted.svelte';
import type { NumberIn } from '$lib/numberings/numbers';
import { inLine, longOf } from '$lib/project/model/in-lines';
import { isOfPages, paragraphsOf, type NumberAt } from '$lib/project/model/numberings';
import type { Project } from '$lib/project/model/project.svelte';
import { sameWay } from '$lib/project/model/spots';
import type { Rect } from '../drawn-boxes';
import { inside, off, pileAt, samePlace, straight, turnedWith, under, type Point } from '../under';

/** A number of a page, with the text that it stands at and the box of that. */
export interface NumberOn {
  box: MapBox;
  thing: MapThing;
  one: MapNumber;
}

/** All numbers of a page, those that are not printed among them. */
export function* numbersOn(map: PageMap): Generator<NumberOn> {
  for (const box of map.boxes)
    for (const thing of box.things)
      for (const one of thing.numbers ?? []) yield { box, thing, one };
}

/** The line that a number stands at; the text, where its map has no such line. */
export const lineOf = ({ thing, one }: NumberOn): Rect => thing.lines?.[one.line] ?? thing;

/** So wide at least, in points, is what is pressed of a number in a margin, and of the room of one that is not printed. */
const LEAST = 8;
const ROOM = 16;

/**
 * What of the page is a number's for the pointer: no more than itself where it stands among the words. In a margin a short one
 * is a little wider than it is, away from the text; and the room of one that is not printed is as high as its line, so that one
 * need not aim at what is not seen.
 */
export function roomOf(on: NumberOn): Rect {
  const { one } = on;
  const { x, y, width, height } = one;
  const isShown = one.printed !== null;
  const line = lineOf(on);
  if (isShown && (one.position === 'text' || one.position === 'above'))
    return { x, y, width, height };
  const more = Math.max(0, (isShown ? LEAST : ROOM) - width);
  const isBefore = x + width / 2 < line.x + line.width / 2;
  const top = isShown ? y : Math.min(y, line.y);
  const foot = isShown ? y + height : Math.max(y + height, line.y + line.height);
  return { x: isBefore ? x - more : x, y: top, width: width + more, height: foot - top };
}

/**
 * The number at a point of a page, or the room of one that is not printed, which is seen when it is pointed at. What lies in
 * front of it there goes before it; and before a room goes all that can be pressed there at all, so that it takes nothing but
 * the margin beside its line. `near` is how near the edge of a box, in points, is of that box.
 */
export function numberAt(map: PageMap, point: Point, near = 0): NumberOn | null {
  let found: NumberOn | null = null;
  for (const on of numbersOn(map)) {
    if (found && found.one.printed !== null && on.one.printed === null) continue;
    if (inside(straight(straight(point, on.box), on.thing), roomOf(on))) found = on;
  }
  if (!found) return null;
  const lies = pileAt(map, point[0], point[1], { by: near });
  const order = (box: MapBox) => map.boxes.indexOf(box);
  const isHidden =
    found.one.printed === null
      ? lies.some(({ has }) => has !== 'gap')
      : lies.some(
          ({ has, box }) => (has === 'words' || has === 'thing') && order(box) > order(found!.box),
        );
  return isHidden ? null : found;
}

/** A part of a page that is of a number, as it is seen: where its middle comes when what it is in is turned. */
export function seen({ box, thing }: NumberOn, { x, y, width, height }: Rect): Rect {
  const middle: Point = [x + width / 2, y + height / 2];
  const [mx, my] = turnedWith(turnedWith(middle, thing), box);
  return { x: mx - width / 2, y: my - height / 2, width, height };
}

/**
 * A number of a page as the menu, the field and the drag have it. One that the window counts too is the one it has at that place,
 * with all that it knows of it; one that the pages alone count is as the map tells it. Nothing where the text has been changed since the pages
 * were made, and has no such number there any more.
 */
export function asNumber(project: Project, at: string, { thing, one }: NumberOn): NumberIn | null {
  const { element, steps } = thing.place;
  if (!element) return null;
  const text = numbersOfTexts(project, at).texts.get(element);
  // By its id, of which a text has one, and not by the key: a page that looks as it did is not told of anew where a numbering
  // has come to belong to another element or to the document type.
  const n = text?.reaching.find(({ of }) => of.id === one.numbering)?.n;
  if (!text || n === undefined) return null;
  const known = text.numbers.find(
    (is) => is.n === n && is.spot.at === one.at && sameWay(is.spot.steps, steps),
  );
  if (known) return { element, number: known };
  if (!isOfThePages(project, at, n)) return null;
  const { label, printed, position, begins, usually } = one;
  const number: NumberAt = {
    ...{ n, spot: { steps, at: one.at }, label, printed, refers: '', position },
    ...{ set: !!one.set, joined: !!one.joined },
    ...(begins ? { begins } : {}),
    ...(usually ? { usually } : {}),
  };
  return { element, number };
}

/** Whether the pages alone count a numbering, by its number among those of the document. */
export function isOfThePages(project: Project, at: string, n: number): boolean {
  const all = numbersOfTexts(project, at).numberings.map(({ of }) => of);
  return !!all[n] && isOfPages(all[n], all);
}

/** Where a column of a box lies that something stands in, across the page. */
function columnOf({ x, width, columns }: MapBox, line: Rect): [x: number, width: number] {
  const middle = line.x + Math.min(line.width, 1) / 2;
  return columns?.find(([left, wide]) => middle >= left && middle <= left + wide) ?? [x, width];
}

/** Two lines that begin so near to each other, in points, stand side by side. */
const BESIDE = 1;

/**
 * The line that a number of one numbering would come to at a point of a page: of the column that the point is in or nearest to, the
 * one that begins last over it, or the first. `may` says at which it can come to stand.
 */
export function landingOn(
  map: PageMap,
  point: Point,
  key: string,
  may: (on: NumberOn) => boolean,
): NumberOn | null {
  let found: { on: NumberOn; aside: number; top: number; away: number } | null = null;
  for (const on of numbersOn(map)) {
    if (on.one.key !== key || !may(on)) continue;
    const [x, y] = straight(straight(point, on.box), on.thing);
    const line = lineOf(on);
    const aside = off(x, ...columnOf(on.box, line));
    const next = { on, aside, top: line.y - y, away: off(x, line.x, line.width) };
    if (!found || isBetter(next, found)) found = next;
  }
  return found?.on ?? null;
}

function isBetter(
  a: { aside: number; top: number; away: number },
  b: { aside: number; top: number; away: number },
): boolean {
  if (Math.abs(a.aside - b.aside) > BESIDE) return a.aside < b.aside;
  if (Math.abs(a.top - b.top) <= BESIDE) return a.away < b.away;
  // Over the point goes before under it; then the nearest.
  if (a.top <= 0 !== b.top <= 0) return a.top <= 0;
  return Math.abs(a.top) < Math.abs(b.top);
}

/** The same number in the map of a page that was made anew; nothing where it is not there. */
export function sameOn(map: PageMap, { thing, one }: NumberOn): NumberOn | null {
  for (const on of numbersOn(map))
    if (on.one.key === one.key && on.one.at === one.at && samePlace(on.thing.place, thing.place))
      return on;
  return null;
}

/** A word of a text of the writer's, with the line that it is in, and how far across that is meant, as if nothing was turned. */
export interface WordAt {
  box: MapBox;
  thing: MapThing;
  line: MapLine;
  word: MapWord;
  across: number;
}

/** The word at a point of a page; beside the texts the nearest of the line that is as high, which is the first or the last of it. */
export function wordAt(map: PageMap, point: Point): WordAt | null {
  const at = under(map, ...point);
  const { box, thing, line, word } = at ?? {};
  if (box && thing && line && word) {
    const [from, width] = word;
    return { box, thing, line, word, across: Math.max(from, Math.min(from + width, at?.x ?? 0)) };
  }
  let found: (WordAt & { away: number }) | null = null;
  for (const box of map.boxes)
    for (const thing of box.things)
      for (const line of thing.lines ?? []) {
        const [x, y] = straight(straight(point, box), thing);
        const away = off(x, line.x, line.width);
        if (!line.words.length || off(y, line.y, line.height) || (found && away >= found.away))
          continue;
        const isBefore = x < line.x + line.width / 2;
        const word = isBefore ? line.words[0] : line.words[line.words.length - 1];
        const across = isBefore ? word[0] : word[0] + word[1];
        found = { box, thing, line, word, across, away };
      }
  return found;
}

/** The letter of a line that is under a point so far across the page: the last, where the line ends before it. */
export function letterOn({ stops }: Pick<LettersLine, 'stops'>, x: number): number {
  for (const [nth, [at, here]] of stops.entries()) {
    const next = stops[nth + 1]?.[1] ?? here;
    if (x >= Math.min(here, next) && x < Math.max(here, next)) return at;
  }
  const off = ([, here]: LettersLine['stops'][number]) => Math.abs(here - x);
  return stops.reduce((best, stop) => (off(stop) < off(best) ? stop : best))[0];
}

/** A place in a text, or the next after it where a word begins: no number stands before a space, but at the end of a line. */
export function atWord(project: Project, spot: Spot): Spot {
  const blocks = spot.element ? project.blocksOf(spot.element) : [];
  for (const { p, steps } of paragraphsOf(blocks)) {
    if (!sameWay(steps, spot.steps)) continue;
    let letters = '';
    for (const { i } of inLine(p.content))
      letters += i.kind === 'text' ? i.text : '\uFFFC'.repeat(longOf(i));
    const spaces = /^[ \u00a0]+(?!$|\uFFFC)/.exec(letters.slice(spot.at))?.[0].length ?? 0;
    return { ...spot, at: spot.at + spaces };
  }
  return spot;
}
