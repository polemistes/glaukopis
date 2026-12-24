/**
 * Words selected on the pages by dragging over them: which words a drag goes
 * over, and what of each, by the maps of the pages alone. Nothing here looks
 * at the text or the window.
 *
 * What is read on a page goes in streams: the running text, with all that
 * stands in it and in boxes of its own; the notes; and each box of what a
 * page says of itself, a running head or a number of a page, alone. A
 * selection stays in the stream it began in, so that a word divided between
 * two pages is not parted by the number of the page under it.
 *
 * Within a stream the words of a page are in the order of the document: by
 * the element they are of, and then by the way to their text and the letter
 * they begin with. So a selection goes through the columns of a page and
 * the boxes a text runs through as it is read, and a word divided at the end
 * of a line or a page is two pieces of the same text that follow each other.
 */

import type { MapBox, MapLine, MapThing, MapWord, PageMap, Step, TextPlace } from '$lib/api/pages';
import { samePlace } from '../under';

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

/** A stream that is a box of a page alone, which a selection never leaves. */
export const isAlone = (stream: string) => stream.includes('/');

/** Where elements stand in the document, by their ids. */
export type Order = (element: string | null) => number;

/** How a step of a way is counted: in this order where two stand side by side. */
const RANK = {
  number: -1,
  name: 0,
  made: 1,
  block: 2,
  caption: 3,
  cell: 4,
  side: 5,
  of: 6,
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
    else if (step === 'caption') key.push(RANK.caption);
    else if ('made' in step) key.push(RANK.made, step.made);
    else if ('block' in step) key.push(RANK.block, step.block);
    else if ('cell' in step) key.push(RANK.cell, step.cell[0], step.cell[1]);
    else if ('side' in step) key.push(RANK.side, step.side);
    else if ('of' in step) key.push(RANK.of, step.of);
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

/** One end of a selection: on a page, the word there by its number among the pieces of the stream, and the letter. */
export interface End {
  page: number;
  index: number;
  at: number;
}

/** Which of two ends comes first. */
export const compareEnds = (a: End, b: End) => a.page - b.page || a.index - b.index || a.at - b.at;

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

/** How far a number is from a stretch; nought within it. */
const off = (n: number, from: number, length: number) => Math.max(0, from - n, n - (from + length));

/**
 * The end of a selection at a point of a page, in points: over all the words
 * of the stream its first letter, under all of them past its last, and else
 * the letter nearest the point in the nearest line. Nothing where the stream
 * has no words on the page.
 */
export function endAt(pieces: readonly Piece[], page: number, x: number, y: number): End | null {
  if (!pieces.length) return null;
  let [top, foot] = [Infinity, -Infinity];
  for (const { line } of pieces) {
    top = Math.min(top, line.y);
    foot = Math.max(foot, line.y + line.height);
  }
  if (y < top) return { page, index: 0, at: pieces[0].word[2] };
  if (y > foot) {
    const index = pieces.length - 1;
    return { page, index, at: pieces[index].word[3] };
  }
  // The nearest line, by its height and then across.
  let line: MapLine | null = null;
  let least = [Infinity, Infinity];
  for (const piece of pieces) {
    const l = piece.line;
    const away = [off(y, l.y, l.height), off(x, l.x, l.width)];
    if (away[0] < least[0] || (away[0] === least[0] && away[1] < least[1])) {
      line = l;
      least = away;
    }
  }
  // In that line, the word that is nearest, and the letter in it.
  let index = -1;
  let nearest = Infinity;
  pieces.forEach((piece, i) => {
    if (piece.line !== line) return;
    const away = off(x, piece.word[0], piece.word[1]);
    if (away < nearest) {
      nearest = away;
      index = i;
    }
  });
  const word = pieces[index].word;
  return { page, index, at: letterAt(word, x) };
}

/** The first and the last end of a selection, whichever way it was dragged. */
export function ordered(a: End, b: End): [End, End] {
  return compareEnds(a, b) <= 0 ? [a, b] : [b, a];
}

/** A piece of a page and the letters of it that are selected. */
export interface Portion {
  piece: Piece;
  from: number;
  to: number;
}

/** The pieces at the two ends of a selection. */
export interface Ends {
  first: End;
  last: End;
  /** The pieces that they are at. */
  begins: Piece;
  ends: Piece;
}

/**
 * What of the words of a page is selected. What is of the text that a
 * selection begins or ends in is cut at the letter it begins or ends with:
 * so half a word is half a word, wherever its other pieces stand.
 */
export function selectedOn(page: number, pieces: readonly Piece[], ends: Ends): Portion[] {
  const { first, last, begins, ends: ending } = ends;
  if (page < first.page || page > last.page) return [];
  const out: Portion[] = [];
  pieces.forEach((piece, i) => {
    if (page === first.page && i < first.index) return;
    if (page === last.page && i > last.index) return;
    let [from, to] = [piece.word[2], piece.word[3]];
    if (samePlace(piece.thing.place, begins.thing.place)) from = Math.max(from, first.at);
    if (samePlace(piece.thing.place, ending.thing.place)) to = Math.min(to, last.at);
    if (from < to) out.push({ piece, from, to });
  });
  return out;
}

/** A turn about a point of the page, by so many degrees. */
export interface Turn {
  turn: number;
  x: number;
  y: number;
}

/** A part of a line that is selected, as it is drawn: in points of its page, with the turns of what it is in. */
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

/**
 * What is drawn of a selection on a page: for each line, from the first
 * letter selected in it to the last, the spaces between the words with them.
 */
export function litOf(portions: readonly Portion[]): Lit[] {
  const out: Lit[] = [];
  let was = null as { line: MapLine; lit: Lit } | null;
  for (const { piece, from, to } of portions) {
    const { line, word } = piece;
    const [left, right] = [xOf(word, from), xOf(word, to)];
    if (was?.line === line) {
      const lit = was.lit;
      const end = Math.max(lit.x + lit.width, right);
      lit.x = Math.min(lit.x, left);
      lit.width = end - lit.x;
      continue;
    }
    const lit: Lit = {
      x: left,
      y: line.y,
      width: right - left,
      height: line.height,
      turns: turnsOf(piece.box, piece.thing),
    };
    out.push(lit);
    was = { line, lit };
  }
  return out;
}

/** Some letters of a text that are selected, with what the pages say that text is. */
export interface Stretch {
  place: TextPlace;
  kind: MapThing['kind'];
  style: string;
  from: number;
  to: number;
}

/**
 * The letters selected, text by text in the order they were read: the pieces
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
