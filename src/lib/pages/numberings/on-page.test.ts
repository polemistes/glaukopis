import { describe, expect, it, vi } from 'vitest';
import type { MapBox, MapNumber, MapThing, PageMap } from '$lib/api/pages';
import type { Numbering } from '$lib/api/numberings';
import { projectOf, verse, words } from '$lib/numberings/testing';
import { PROJECT } from '$lib/project/model/types';
import { lineOf } from '../fixtures';
import {
  asNumber,
  atWord,
  landingOn,
  letterOn,
  numberAt,
  numbersOn,
  roomOf,
  seen,
  wordAt,
  type NumberOn,
} from './on-page';

vi.mock('$lib/document/documents.svelte', async (original) => ({
  ...(await original<object>()),
  documents: { shownAt: () => undefined },
}));

/** A number in the left margin of a line, 20 points from it and 6 wide, or only the room of it. */
const number = (line: number, y: number, label: string, more: Partial<MapNumber> = {}) =>
  ({
    ...{ numbering: 'L', key: `${PROJECT}/L`, at: line * 12, label, printed: label },
    ...{ position: 'left', line, x: 74, y: y + 2, width: 6, height: 8, ...more },
  }) as MapNumber;
const unshown = { printed: null };

/** A paragraph of three lines at 100 from the left, every second of which has its number printed. */
const text = (y: number, element = 'a', x = 100): MapThing => ({
  kind: 'text',
  place: { element, steps: [{ block: 0 }] },
  style: 'line',
  ...{ x, y, width: 200, height: 42 },
  lines: [0, 1, 2].map((n) => lineOf(x, y + n * 14, n * 12, 2)),
  numbers: [0, 1, 2].map((n) =>
    number(n, y + n * 14, String(n + 1), { x: x - 26, ...(n % 2 ? {} : unshown) }),
  ),
});
const box = (name: string, things: MapThing[], more: Partial<MapBox> = {}): MapBox => ({
  ...{ name, carries: 'text', x: 100, y: 50, width: 200, height: 400, things, ...more },
});
const page = (...boxes: MapBox[]): PageMap => ({ number: 1, stamp: 1, left: false, boxes });

const label = (on: NumberOn | null) => on && on.one.label;

describe('a number at a point of a page', () => {
  it('is the one that is printed there, or the room of one that is not, beside its line alone', () => {
    const map = page(box('text', [text(100)]));
    expect(label(numberAt(map, [76, 120]))).toBe('2');
    // The room of one that is not seen is a little wider, away from the text, and as high as its line.
    expect(label(numberAt(map, [66, 101]))).toBe('1');
    expect(label(numberAt(map, [66, 120]))).toBe(null);
    expect(roomOf([...numbersOn(map)][0])).toEqual({ x: 64, y: 100, width: 16, height: 12 });
    // What is between them and the text is the margin of the page, and what is in the text is that.
    for (const [x, y] of [
      [90, 101],
      [90, 120],
      [120, 101],
      [40, 101],
    ])
      expect(numberAt(map, [x, y])).toBe(null);
  });

  it('is not there where something lies in front, nor its room where anything can be pressed', () => {
    const aside = { x: 60, y: 90, width: 30, height: 60, carries: 'nothing' as const };
    const over = box('over', [], aside);
    // Nothing is in it: what is printed is seen through it, but it is what one goes for elsewhere.
    expect(label(numberAt(page(box('text', [text(100)]), over), [76, 120]))).toBe('2');
    expect(numberAt(page(box('text', [text(100)]), over), [76, 105])).toBe(null);
    const image: MapThing = {
      kind: 'picture',
      place: { element: 'b', steps: [{ block: 0 }] },
      style: 'figure',
      ...{ x: 60, y: 90, width: 30, height: 60 },
    };
    const full = box('over', [image], aside);
    expect(numberAt(page(box('text', [text(100)]), full), [76, 120])).toBe(null);
    expect(label(numberAt(page(full, box('text', [text(100)])), [76, 120]))).toBe('2');
  });

  it('stands among the words where it is printed there, and takes no more than itself', () => {
    const inText = text(100);
    const at = { position: 'text' as const, x: 130, width: 4 };
    inText.numbers = [number(0, 100, '16', at), number(1, 114, '17', { ...at, ...unshown })];
    const map = page(box('text', [inText]));
    expect(label(numberAt(map, [131, 105]))).toBe('16');
    expect(numberAt(map, [128, 105])).toBe(null);
    // The room of one that is not printed takes no words.
    expect(numberAt(map, [131, 119])).toBe(null);
  });

  it('is found and seen where it is once its box is turned', () => {
    const map = page(
      box('text', [text(100)], { x: 100, y: 100, width: 200, height: 200, turn: 90 }),
    );
    const [, two] = numbersOn(map);
    const { x, y, width, height } = seen(two, two.one);
    const middle: [number, number] = [x + width / 2, y + height / 2];
    expect(middle.map(Math.round)).toEqual([280, 77]);
    expect(label(numberAt(map, middle))).toBe('2');
    expect(numberAt(map, [76, 120])).toBe(null);
  });
});

describe('a number of a page, to what the text has', () => {
  const L: Numbering = { id: 'L', numbers: 'lines', every: 2 };
  const P: Numbering = { id: 'P', numbers: 'page-lines', every: 1 };

  it('is the one that is counted at that place, with what is known of it there', () => {
    const { p, ids } = projectOf([verse('Sing, goddess', 'the anger', 'of Achilles')]);
    p.addNumberings(PROJECT, [L]);
    const [on] = numbersOn(page(box('text', [text(100, ids[0])])));
    // The second line begins after thirteen letters and the break.
    const there = (at: number) =>
      asNumber(p, PROJECT, { ...on, one: { ...on.one, at, label: 'old' } });
    expect(there(14)).toMatchObject({
      element: ids[0],
      number: { label: '2', printed: '2', usually: { counted: true, shown: true } },
    });
    // The text has been changed since the pages were made, or the numbering is there no more.
    expect(there(12)).toBe(null);
    p.removeNumbering(PROJECT, 'L');
    expect(there(14)).toBe(null);
  });

  it('is found also where its numbering has come to belong to another element since the page was made', () => {
    const { p, ids } = projectOf([verse('a', 'b')]);
    p.addNumberings(ids[0], [L]);
    const [on] = numbersOn(page(box('text', [text(100, ids[0])])));
    const one: MapNumber = { ...on.one, key: `${ids[0]}/L`, at: 0 };
    p.moveNumbering(ids[0], 'L', PROJECT);
    expect(asNumber(p, PROJECT, { ...on, one })?.number.label).toBe('1');
  });

  it('is as the page tells it where only the pages count it', () => {
    const { p, ids } = projectOf([verse('Sing, goddess')]);
    p.addNumberings(PROJECT, [L, P]);
    const [on] = numbersOn(page(box('text', [text(100, ids[0])])));
    const usually = { counted: true, shown: false, begins: false };
    const one: MapNumber = { ...on.one, numbering: 'P', key: `${PROJECT}/P`, at: 6, usually };
    expect(asNumber(p, PROJECT, { ...on, one })).toEqual({
      element: ids[0],
      number: {
        ...{ n: 1, spot: { steps: [{ block: 0 }], at: 6 }, label: '1', printed: null, refers: '' },
        ...{ position: 'left', set: false, joined: false, usually },
      },
    });
  });
});

describe('where a number that is dragged comes to stand', () => {
  const landing = (map: PageMap, x: number, y: number, may = (_: NumberOn) => true) => {
    const on = landingOn(map, [x, y], `${PROJECT}/L`, may);
    return on && [on.thing.place.element, on.one.label];
  };

  it('is the line that begins last over the pointer, or the first, of the lines that it may come to', () => {
    const map = page(box('text', [text(100), text(200, 'b')]));
    expect(landing(map, 76, 60)).toEqual(['a', '1']);
    expect(landing(map, 150, 116)).toEqual(['a', '2']);
    // Under the last line of a text, as in what it goes on on without a number.
    expect(landing(map, 150, 180)).toEqual(['a', '3']);
    expect(landing(map, 150, 180, ({ one }) => one.label !== '3')).toEqual(['a', '2']);
    expect(landing(map, 150, 180, () => false)).toBe(null);
  });

  it('is in the column that the pointer is in, or nearest to', () => {
    const columns: [number, number][] = [
      [100, 200],
      [340, 200],
    ];
    const wide = { width: 440, columns };
    const map = page(box('text', [text(100), text(100, 'b', 340)], wide));
    expect(landing(map, 200, 130)).toEqual(['a', '3']);
    expect(landing(map, 335, 130)).toEqual(['b', '3']);
    expect(landing(map, 20, 116)).toEqual(['a', '2']);
  });
});

describe('the word that a number is dragged to', () => {
  it('is the one under the pointer, or, beside the texts, the first or the last of the line there', () => {
    const map = page(box('text', [text(100)]));
    const at = (x: number, y: number) => {
      const found = wordAt(map, [x, y]);
      return found && [found.word[2], found.across];
    };
    expect(at(160, 120)).toEqual([18, 160]);
    expect(at(20, 120)).toEqual([12, 100]);
    expect(at(390, 120)).toEqual([18, 190]);
    expect(at(20, 300)).toBe(null);
  });
});

describe('the letter that is pressed', () => {
  const stops: [number, number][] = [
    [4, 100],
    [5, 110],
    [6, 120],
  ];

  it('is the one under the pointer, also where that is nearer to the next', () => {
    expect([99, 100, 109, 111, 119, 130].map((x) => letterOn({ stops }, x))).toEqual([
      4, 4, 4, 5, 5, 6,
    ]);
    // Read from right to left.
    const back = stops.map(([at], i): [number, number] => [at, 120 - i * 10]);
    expect([119, 111, 101].map((x) => letterOn({ stops: back }, x))).toEqual([4, 4, 5]);
  });

  it('is that of the next word where it is a space, but at the end of the text', () => {
    const { p, ids } = projectOf([verse([words('Sing,  goddess ')])]);
    const at = (so: number) => atWord(p, { element: ids[0], steps: [{ block: 0 }], at: so }).at;
    expect([0, 4, 5, 6, 7].map(at)).toEqual([0, 4, 7, 7, 7]);
    expect(at(14)).toBe(14);
  });
});
