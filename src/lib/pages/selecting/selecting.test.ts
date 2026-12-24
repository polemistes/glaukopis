import { describe, expect, it } from 'vitest';
import type { MapBox, MapLine, MapThing, PageMap, TextPlace } from '$lib/api/pages';
import {
  compareKeys,
  endAt,
  keyOf,
  letterAt,
  litOf,
  ordered,
  piecesOf,
  selectedOn,
  stretchesOf,
  xOf,
  type End,
  type Ends,
  type Order,
  type Piece,
} from './selecting';

const order: Order = (element) => (element === null ? Infinity : ['a', 'b'].indexOf(element));

/** A line at a height of words given by their letters in the text: each 10 points a letter, a space of 5 between. */
function line(y: number, words: [from: number, to: number][], x = 50): MapLine {
  let at = x;
  const out = words.map(([from, to]): [number, number, number, number] => {
    const word: [number, number, number, number] = [at, (to - from) * 10, from, to];
    at += (to - from) * 10 + 5;
    return word;
  });
  return { x, y, base: y + 9, width: at - 5 - x, height: 12, words: out };
}

function thing(place: TextPlace, lines: MapLine[]): MapThing {
  const ys = lines.map((l) => l.y);
  return {
    kind: 'text',
    place,
    style: 'text',
    x: 50,
    y: Math.min(...ys),
    width: 300,
    height: Math.max(...ys) + 12 - Math.min(...ys),
    lines,
  };
}

const box = (name: string, carries: MapBox['carries'], things: MapThing[]): MapBox => ({
  name,
  carries,
  x: 40,
  y: 40,
  width: 320,
  height: 500,
  things,
});

const page = (number: number, boxes: MapBox[]): PageMap => ({
  number,
  stamp: number,
  left: false,
  boxes,
});

const p = (element: string, block: number): TextPlace => ({ element, steps: [{ block }] });

describe('the order of the document', () => {
  it('has the name of an element first, then what the program makes in it, then its text', () => {
    const name = keyOf(order, { element: 'a', steps: ['name'] }, 3);
    const made = keyOf(order, { element: 'a', steps: [{ made: 0 }] }, 0);
    const text = keyOf(order, p('a', 0), 0);
    const next = keyOf(order, { element: 'b', steps: ['name'] }, 0);
    expect([text, next, made, name].sort(compareKeys)).toEqual([name, made, text, next]);
  });

  it('reads a note where its sign stands', () => {
    const note = keyOf(order, { element: 'a', steps: [{ block: 1 }, { note: 4 }] }, 2);
    expect(compareKeys(keyOf(order, p('a', 1), 4), note)).toBeLessThan(0);
    expect(compareKeys(keyOf(order, p('a', 1), 5), note)).toBeGreaterThan(0);
  });

  it('has what is said of a table before what is in its cells', () => {
    const said = keyOf(order, { element: 'a', steps: [{ block: 2 }, 'caption'] }, 9);
    const cell = keyOf(
      order,
      { element: 'a', steps: [{ block: 2 }, { cell: [0, 0] }, { block: 0 }] },
      0,
    );
    expect(compareKeys(said, cell)).toBeLessThan(0);
  });

  it('puts the words of a page in the order of the document, each stream by itself', () => {
    // The second column is told of before the first, and a running head and the notes are among them.
    const map = page(1, [
      box('head', 'name', [thing({ element: null, steps: [{ made: 0 }] }, [line(10, [[0, 4]])])]),
      { ...box('side', 'element', [thing(p('b', 0), [line(60, [[0, 4]])])]), said: 'b' },
      box('text', 'text', [
        thing(p('a', 1), [line(100, [[0, 3]])]),
        thing(p('a', 0), [
          line(60, [
            [0, 5],
            [6, 9],
          ]),
        ]),
      ]),
      box('notes', 'notes', [
        thing({ element: 'a', steps: [{ block: 0 }, { note: 9 }] }, [line(400, [[0, 4]])]),
      ]),
    ]);
    const text = piecesOf(map, 'text', order).map(({ thing, word }) => [
      thing.place.steps,
      word[2],
    ]);
    expect(text).toEqual([
      [[{ block: 0 }], 0],
      [[{ block: 0 }], 6],
      [[{ block: 1 }], 0],
    ]);
    expect(piecesOf(map, 'notes', order)).toHaveLength(1);
    expect(piecesOf(map, '1/head', order)).toHaveLength(1);
    // What stands in a box is a text of its own.
    expect(piecesOf(map, 'element b', order)).toHaveLength(1);
  });
});

describe('the ends of a selection', () => {
  const pieces = piecesOf(
    page(1, [
      box('text', 'text', [
        thing(p('a', 0), [
          line(60, [
            [0, 5],
            [6, 10],
          ]),
          line(80, [[11, 14]]),
        ]),
      ]),
    ]),
    'text',
    order,
  );

  it('are at the letter nearest the point: half a word is half a word', () => {
    // The first word stands from 50 to 100, a letter every 10 points.
    expect(letterAt(pieces[0].word, 71)).toBe(2);
    expect(endAt(pieces, 1, 71, 64)).toEqual({ page: 1, index: 0, at: 2 });
    expect(xOf(pieces[0].word, 2)).toBe(70);
  });

  it('are at the first letter over the words and past the last under them', () => {
    expect(endAt(pieces, 1, 300, 5)).toEqual({ page: 1, index: 0, at: 0 });
    expect(endAt(pieces, 1, 0, 900)).toEqual({ page: 1, index: 2, at: 14 });
  });

  it('are in the nearest line, at its last letter beyond it', () => {
    expect(endAt(pieces, 1, 999, 70)).toEqual({ page: 1, index: 1, at: 10 });
  });

  it('are none on a page whose stream has no words', () => {
    expect(endAt([], 1, 10, 10)).toBeNull();
  });
});

/** The ends of a selection from one piece to another, by their letters. */
function ends(on: Record<number, Piece[]>, a: End, b: End): Ends {
  const [first, last] = ordered(a, b);
  return { first, last, begins: on[first.page][first.index], ends: on[last.page][last.index] };
}

describe('what is selected', () => {
  // A paragraph whose word "together" (letters 6 to 14) is divided at the end of a line,
  // and whose word "pages" (20 to 25) is divided at the end of the page.
  const one = piecesOf(
    page(1, [
      box('text', 'text', [
        thing(p('a', 0), [
          line(60, [
            [0, 5],
            [6, 10],
          ]),
          line(80, [
            [10, 14],
            [15, 19],
            [20, 22],
          ]),
        ]),
      ]),
    ]),
    'text',
    order,
  );
  const two = piecesOf(
    page(2, [
      box('text', 'text', [
        thing(p('a', 0), [
          line(60, [
            [22, 25],
            [26, 30],
          ]),
        ]),
        thing(p('a', 1), [line(80, [[0, 4]])]),
      ]),
    ]),
    'text',
    order,
  );
  const on = { 1: one, 2: two };

  it('is the letters from one end to the other, a word divided at a line or a page one stretch', () => {
    const selected = ends(on, { page: 2, index: 1, at: 28 }, { page: 1, index: 0, at: 2 });
    const portions = [...selectedOn(1, one, selected), ...selectedOn(2, two, selected)];
    expect(portions.map(({ from, to }) => [from, to])).toEqual([
      [2, 5],
      [6, 10],
      [10, 14],
      [15, 19],
      [20, 22],
      [22, 25],
      [26, 28],
    ]);
    expect(stretchesOf(portions)).toEqual([
      { place: p('a', 0), kind: 'text', style: 'text', from: 2, to: 28 },
    ]);
  });

  it('goes over paragraphs and pages', () => {
    const selected = ends(on, { page: 1, index: 4, at: 21 }, { page: 2, index: 2, at: 2 });
    expect(selectedOn(1, one, selected).map(({ from, to }) => [from, to])).toEqual([[21, 22]]);
    expect(stretchesOf([...selectedOn(1, one, selected), ...selectedOn(2, two, selected)])).toEqual(
      [
        { place: p('a', 0), kind: 'text', style: 'text', from: 21, to: 30 },
        { place: p('a', 1), kind: 'text', style: 'text', from: 0, to: 2 },
      ],
    );
  });

  it('is drawn a line at a time, from the first letter to the last with the spaces between', () => {
    const selected = ends(on, { page: 1, index: 0, at: 2 }, { page: 1, index: 3, at: 17 });
    const lit = litOf(selectedOn(1, one, selected));
    expect(lit.map(({ x, y, width }) => [x, y, width])).toEqual([
      [70, 60, 75],
      [50, 80, 65],
    ]);
  });
});
