import { describe, expect, it } from 'vitest';
import type { LettersLine, MapBox } from '$lib/api/pages';
import { backwards, between, endsOf, heldIn, lineOf, placeAt, standIn, xAt } from './lines';

/** A line of letters of five points from one place in the text to another, at a height of a page. */
const line = (
  from: number,
  to: number,
  y: number,
  more: Partial<LettersLine> = {},
): LettersLine => ({
  ...{ page: 1, box: 'text', x: 50, y, width: (to - from) * 5, height: 12, base: y + 9, space: 3 },
  stops: Array.from({ length: to - from + 1 }, (_, i) => [from + i, 50 + i * 5]),
  ...more,
});

describe('where the cursor stands', () => {
  // The space between the first two is not printed; the word between the last two is divided.
  const lines = [line(0, 10, 100), line(11, 20, 114), line(20, 25, 128)];

  it('is at its place on its line', () => {
    expect(standIn(lines, 3)).toMatchObject({ page: 1, box: 'text', x: 65, y: 100, height: 12 });
    expect(standIn(lines, 11)).toMatchObject({ x: 50, y: 114 });
    expect(standIn([], 3)).toBeNull();
  });

  it('is at the beginning of a line where that is the end of the one before too, unless it was brought there', () => {
    expect(standIn(lines, 20)).toMatchObject({ x: 50, y: 128 });
    expect(standIn(lines, 20, { page: 1, y: 114 })).toMatchObject({ x: 95, y: 114 });
    expect(standIn(lines, 20, { page: 1, y: 128 })).toMatchObject({ x: 50, y: 128 });
  });

  it('is past the end by the spaces that are written there and are not printed', () => {
    expect(standIn(lines, 27)).toMatchObject({ x: 81, y: 128 });
    expect(xAt(line(0, 4, 0), 4)).toBe(70);
  });

  it('is no further out than its box, or the column its line is in, whatever comes after its line', () => {
    const box = { name: 'text', x: 50, width: 100 } as MapBox;
    const columns: MapBox['columns'] = [
      [50, 45],
      [105, 45],
    ];
    const at = (n: number, more: Partial<MapBox> = {}) =>
      heldIn(standIn(lines, n)!, { ...box, ...more }).x;
    expect([at(27), at(2000), at(2000, { columns })]).toEqual([81, 150, 95]);
    // What is printed further out than its box is where it is.
    expect(at(10, { width: 40 })).toBe(100);
    expect(heldIn(standIn(lines, 27)!, undefined).x).toBe(81);
  });

  it('of what is printed on many pages is where one writes', () => {
    const header = [1, 2, 3].map((page) => line(0, 5, 20, { page, box: 'header' }));
    expect(standIn(header, 2, { page: 2 })?.page).toBe(2);
    expect(standIn(header, 2, { page: 9 })?.page).toBe(3);
    const twice = [line(0, 5, 20, { box: 'one' }), line(0, 5, 20, { box: 'two' })];
    expect(standIn(twice, 9, { page: 1, box: 'one' })?.box).toBe('one');
  });

  it('is where a field begins, for a place within what is one', () => {
    const field = line(0, 3, 0, {
      stops: [
        [0, 50],
        [1, 55],
        [4, 90],
      ],
    });
    expect([xAt(field, 2), xAt(field, 4)]).toEqual([55, 90]);
  });
});

describe('a line', () => {
  it('has the place nearest to so far across, and its two ends', () => {
    const one = line(6, 12, 100);
    expect([placeAt(one, 0), placeAt(one, 62), placeAt(one, 500)]).toEqual([6, 8, 12]);
    expect(endsOf(one)).toEqual([6, 12]);
    expect(lineOf([one], 3)).toBe(one);
  });

  it('read from right to left has its places so, and its unprinted spaces at its left', () => {
    const one = line(0, 4, 0, {
      stops: [
        [0, 90],
        [1, 80],
        [2, 70],
        [3, 60],
      ],
    });
    expect(backwards(one)).toBe(true);
    expect([xAt(one, 1), xAt(one, 5), placeAt(one, 71)]).toEqual([80, 54, 2]);
    expect(between(one, 1, 3)).toEqual([[60, 20]]);
  });
});

describe('what is marked of a line', () => {
  it('is from the one place to the other, no more than the line has', () => {
    const one = line(6, 12, 100);
    expect(between(one, 7, 9)).toEqual([[55, 10]]);
    expect(between(one, 0, 9)).toEqual([[50, 15]]);
    expect(between(one, 9, 20)).toEqual([[65, 18]]);
    expect(between(one, 0, 6)).toEqual([]);
  });

  it('is in two stretches where the line is read both ways', () => {
    // Three letters from the left, then three from the right, which stand after them.
    const both = line(0, 6, 0, {
      stops: [
        [0, 50],
        [1, 55],
        [2, 60],
        [3, 80],
        [4, 75],
        [5, 70],
        [6, 65],
      ],
    });
    expect(between(both, 0, 2)).toEqual([[50, 10]]);
    expect(between(both, 4, 6)).toEqual([[65, 10]]);
  });
});
