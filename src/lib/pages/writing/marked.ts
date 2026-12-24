/**
 * What is marked on the pages, from one place in the text to another: which
 * words of a page that is, and what of each, by the maps of the pages. Nothing
 * here looks at the text or the window.
 *
 * What is read on a page goes in streams: the running text, with all that
 * stands in it and in boxes of its own; the notes; and each box of what a
 * page says of itself, a running head or a number of a page, alone. What is
 * marked stays in the stream it began in, so that a word divided between
 * two pages is not parted by the number of the page under it.
 *
 * Within a stream the words of a page are in the order of the document: by
 * the element they are of, and then by the way to their text and the letter
 * they begin with. So it goes through the columns of a page and
 * the boxes a text runs through as it is read, and a word divided at the end
 * of a line or a page is two pieces of the same text that follow each other.
 */

import type {
  LettersLine,
  MapBox,
  MapLine,
  MapThing,
  MapWord,
  PageMap,
  Spot,
  Step,
  TextPlace,
} from '$lib/api/pages';
import { samePlace } from '../under';
import { between } from './lines';

/** The stream a box is read in; none where it holds no words. */
export function streamOf(box: MapBox, page: number): string | null {
  switch (box.carries) {
    case 'name':
    case 'number':
      return `${page}/${box.name}`;
    case 'notes':
      return 'notes';
    case 'nothing':
      return null;
    // What a box contains is a text of its own, whatever pages it goes through.
    case 'element':
      return `element ${box.said ?? ''}`;
    default:
      return 'text';
  }
}

/** Where elements stand in the document, by their ids. */
export type Order = (element: string | null) => number;

/** How a step of a way is counted: in this order where two stand side by side. */
const RANK = {
  number: -1,
  name: 0,
  made: 1,
  block: 2,
  cell: 3,
  side: 4,
  of: 5,
  onward: 6,
} as const;
/** A letter, and the sign of a note, which stands among the letters right after the one it follows. */
const AT = 9;

/**
 * The key by which a letter of a text is ordered in the document. A note is
 * read where its sign stands: after the letter before it, and before the one
 * after.
 */
export function keyOf(order: Order, place: TextPlace, at: number): number[] {
  const key = [order(place.element)];
  for (const step of place.steps as Step[]) {
    if (step === 'name') key.push(RANK.name);
    else if (step === 'number') key.push(RANK.number);
    else if ('made' in step) key.push(RANK.made, step.made);
    else if ('block' in step) key.push(RANK.block, step.block);
    else if ('cell' in step) key.push(RANK.cell, step.cell[0], step.cell[1]);
    else if ('side' in step) key.push(RANK.side, step.side);
    else if ('of' in step) key.push(RANK.of, step.of);
    else if ('onward' in step) key.push(RANK.onward, step.onward);
    else if ('note' in step) key.push(AT, step.note + 0.5);
  }
  key.push(AT, at);
  return key;
}

/** Which of two keys comes first; what another key begins with comes before it. */
export function compareKeys(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}

/** Which of two places in the texts comes first. */
export const compareSpots = (order: Order, a: Spot, b: Spot): number =>
  compareKeys(keyOf(order, a, a.at), keyOf(order, b, b.at));

/** A word of a page, or a piece of one, with what it stands in. */
export interface Piece {
  box: MapBox;
  thing: MapThing;
  line: MapLine;
  word: MapWord;
}

/** The words of a stream on a page, in the order of the document. */
export function piecesOf(map: PageMap, stream: string, order: Order): Piece[] {
  const all: { piece: Piece; key: number[]; n: number }[] = [];
  for (const box of map.boxes) {
    if (streamOf(box, map.number) !== stream) continue;
    for (const thing of box.things)
      for (const line of thing.lines ?? [])
        for (const word of line.words)
          all.push({
            piece: { box, thing, line, word },
            key: keyOf(order, thing.place, word[2]),
            n: all.length,
          });
  }
  // Several words made of one thing, as a citation, have the same place: they stay as they are printed.
  all.sort((a, b) => compareKeys(a.key, b.key) || a.n - b.n);
  return all.map(({ piece }) => piece);
}

/** How many letters a word has, as the text counts them. */
const lettersIn = (word: MapWord) => Math.max(0, word[3] - word[2]);

/** The letter of a word that a point across the page is nearest the beginning of. */
export function letterAt(word: MapWord, x: number): number {
  const [left, width, from] = word;
  const n = lettersIn(word);
  if (!n || width <= 0) return x < left + width / 2 ? from : from + n;
  return from + Math.min(n, Math.max(0, Math.round(((x - left) / width) * n)));
}

/** How far across the page a letter of a word begins. */
export function xOf(word: MapWord, at: number): number {
  const [left, width, from] = word;
  const n = lettersIn(word);
  if (!n) return at > from ? left + width : left;
  return left + (width * Math.min(n, Math.max(0, at - from))) / n;
}

/** A piece of a page and the letters of it that are marked. */
export interface Portion {
  piece: Piece;
  from: number;
  to: number;
}

/** From which place in the texts to which something is marked, the first of them first. */
export interface Mark {
  from: Spot;
  to: Spot;
}

/**
 * What of the words of a page is marked. What is of the text that the mark
 * begins or ends in is cut at the letter it begins or ends with: so half a word
 * is half a word, wherever its other pieces stand.
 */
export function markedOf(pieces: readonly Piece[], { from, to }: Mark, order: Order): Portion[] {
  const [begins, ends] = [keyOf(order, from, from.at), keyOf(order, to, to.at)];
  return pieces.flatMap((piece) => {
    const { place } = piece.thing;
    const [, , first, last] = piece.word;
    if (compareKeys(keyOf(order, place, last), begins) <= 0) return [];
    if (compareKeys(keyOf(order, place, first), ends) >= 0) return [];
    const a = samePlace(place, from) ? Math.max(first, from.at) : first;
    const b = samePlace(place, to) ? Math.min(last, to.at) : last;
    return a < b ? [{ piece, from: a, to: b }] : [];
  });
}

/** A turn about a point of the page, by so many degrees. */
export interface Turn {
  turn: number;
  x: number;
  y: number;
}

/** A part of a line that is marked, as it is drawn: in points of its page, with the turns of what it is in. */
export interface Lit {
  x: number;
  y: number;
  width: number;
  height: number;
  turns: Turn[];
}

/** The turns of a box and of a thing in it, each about its middle. */
function turnsOf(box: MapBox, thing: MapThing): Turn[] {
  const out: Turn[] = [];
  for (const one of [box, thing])
    if (one.turn) out.push({ turn: one.turn, x: one.x + one.width / 2, y: one.y + one.height / 2 });
  return out;
}

/** The letters of a text as the engine told where they stand, by its place; nothing where they were not asked for. */
export type LettersOf = (place: TextPlace) => readonly LettersLine[] | undefined;

/**
 * What is drawn of what is marked on a page: for each line, from the first
 * letter marked in it to the last, the spaces between the words with them. Of a
 * line whose letters are known it is exactly those; else as far into a word as
 * the letter is among those of the word.
 */
export function litOf(
  portions: readonly Portion[],
  page: number,
  letters: LettersOf = () => undefined,
): Lit[] {
  const out: Lit[] = [];
  const lines = new Map<MapLine, Portion[]>();
  for (const one of portions)
    lines.set(one.piece.line, [...(lines.get(one.piece.line) ?? []), one]);
  for (const [line, all] of lines) {
    const { box, thing } = all[0].piece;
    const from = Math.min(...all.map((one) => one.from));
    const to = Math.max(...all.map((one) => one.to));
    const known = letters(thing.place)?.find(
      (one) => one.page === page && one.box === box.name && near(one, line),
    );
    const parts = known
      ? between(known, from, to)
      : [across(all.map((one) => [xOf(one.piece.word, one.from), xOf(one.piece.word, one.to)]))];
    for (const [x, width] of parts)
      out.push({ x, y: line.y, width, height: line.height, turns: turnsOf(box, thing) });
  }
  return out;
}

/** The same line, as it is told of in two ways. */
const near = (a: { x: number; y: number }, b: MapLine) =>
  Math.abs(a.y - b.y) < 0.5 && Math.abs(a.x - b.x) < 0.5;

function across(ends: readonly [number, number][]): [x: number, width: number] {
  const [left, right] = [Math.min(...ends.flat()), Math.max(...ends.flat())];
  return [left, right - left];
}

/** Some letters of a text that are marked, with what the pages say that text is. */
export interface Stretch {
  place: TextPlace;
  kind: MapThing['kind'];
  style: string;
  from: number;
  to: number;
}

/**
 * The letters marked, text by text in the order they were read: the pieces
 * of one text that follow each other, as a word divided at the end of a line
 * or of a page, are one stretch of it.
 */
export function stretchesOf(portions: readonly Portion[]): Stretch[] {
  const out: Stretch[] = [];
  for (const { piece, from, to } of portions) {
    const { place, kind, style } = piece.thing;
    const last = out.at(-1);
    if (last && samePlace(last.place, place) && last.kind === kind) {
      last.from = Math.min(last.from, from);
      last.to = Math.max(last.to, to);
    } else out.push({ place, kind, style, from, to });
  }
  return out;
}
