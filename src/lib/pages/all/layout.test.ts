import { describe, expect, it } from 'vitest';
import {
  fromBy,
  layAll,
  middleOf,
  nearest,
  ROOM,
  scrolledTo,
  seenOf,
  slotsOf,
  topOf,
  unitsOf,
} from './layout';

const TWO = { single: false };
const ONE = { single: true };
const sizes = (count: number) => Array.from({ length: count }, () => ({ width: 400, height: 600 }));

describe('all pages laid out', () => {
  it('stand two that face each other together, the first alone at the right', () => {
    expect(unitsOf([1, 2, 3, 4, 5], TWO)).toEqual([[1], [2, 3], [4, 5]]);
    expect(unitsOf([3, 4, 5, 6], TWO)).toEqual([[3], [4, 5], [6]]);
    expect(unitsOf([1, 2, 3], ONE)).toEqual([[1], [2], [3]]);
    // Of those that are shown only some, two face each other only where both are.
    expect(unitsOf([2, 5], TWO)).toEqual([[2], [5]]);
    // The first at the left faces the second, and so it does where the book is bound at the right.
    expect(unitsOf([1, 2, 3], { ...TWO, firstLeft: true })).toEqual([[1, 2], [3]]);
    expect(unitsOf([1, 2, 3], { ...TWO, boundRight: true })).toEqual([[1, 2], [3]]);
  });

  it('as many in a row as the width holds, a group under its heading', () => {
    // Pages 100 high are 67 wide, two that face each other 134, with 20 between.
    const laid = layAll(
      [
        { pages: [1, 2, 3, 4, 5], headed: false },
        { pages: [6, 7, 8, 9], headed: true },
      ],
      sizes(9),
      TWO,
      100,
      2 * ROOM.around + 134 * 2 + 20,
    );
    const at = (n: number) => laid.placed[laid.at.get(n)!];
    // The first alone at the right of its place, the second and third at the spine.
    expect(at(1).x).toBe(ROOM.around + 67);
    expect([at(2).x, at(3).x]).toEqual([ROOM.around + 154, ROOM.around + 154 + 67]);
    expect(at(2)).toMatchObject({ side: 'left', paired: true });
    // The fourth and fifth go on in the next row; the heading comes after them, and then the group.
    expect(at(4).y).toBeGreaterThan(at(1).y);
    expect(laid.headings).toEqual([{ group: 1, y: expect.any(Number) }]);
    expect(laid.headings[0].y).toBeGreaterThan(at(4).y + 100);
    expect(at(6).y).toBe(laid.headings[0].y + ROOM.heading);
    expect(at(6).side).toBe('left');
    expect(laid.rows).toHaveLength(3);
  });

  it('draws only what is in view and near it, and knows where a page is', () => {
    const laid = layAll(
      [{ pages: sizes(200).map((_, i) => i + 1), headed: false }],
      sizes(200),
      ONE,
      100,
      500,
    );
    const seen = seenOf(laid, 0, 300, 300);
    expect(seen.view.length).toBeLessThan(seen.near.length);
    expect(seen.near.length).toBeLessThan(60);
    expect(topOf(laid, 1)).toBe(ROOM.around);
    expect(topOf(laid, 999)).toBeNull();
  });
});

describe('where a page that is moved will stand', () => {
  const laid = layAll([{ pages: [1, 2, 3, 4, 5, 6, 7], headed: false }], sizes(7), TWO, 100, 2000);
  const at = (n: number) => laid.placed[laid.at.get(n)!];

  it('is before each page of its pages, at the spine before a right one, and after the last', () => {
    const slots = slotsOf(laid, [2, 3, 4, 5]);
    expect(slots.map((s) => s.to)).toEqual([2, 3, 4, 5, 6]);
    expect(slots[1].x).toBe(at(3).x);
    expect(slots[0].x).toBe(at(2).x - ROOM.between / 2);
    // After the fifth, a right page: past its edge.
    expect(slots[4].x).toBe(at(5).x + at(5).width + ROOM.between / 2);
  });

  it('is at the other side of each where the book is bound at the right', () => {
    const pages = [1, 2, 3, 4];
    const sides = { ...TWO, boundRight: true };
    const back = layAll([{ pages, headed: false }], sizes(4), sides, 100, 2000);
    const of = (n: number) => back.placed[back.at.get(n)!];
    // The first of two that face each other is at the right of the second.
    expect(of(1).x).toBe(of(2).x + of(2).width);
    const slots = slotsOf(back, pages);
    expect(slots[0].x).toBe(of(1).x + of(1).width + ROOM.between / 2);
    expect(slots[1].x).toBe(of(1).x);
    expect(slots[4].x).toBe(of(4).x - ROOM.between / 2);
  });

  it('is the place nearest the pointer', () => {
    const slots = slotsOf(laid, [2, 3, 4, 5]);
    expect(nearest(slots, at(4).x + 3, at(4).y + 20)?.to).toBe(4);
    expect(nearest(slots, at(5).x + at(5).width, at(5).y)?.to).toBe(6);
    expect(nearest([], 0, 0)).toBeNull();
  });
});

describe('the page that an arrow leads to', () => {
  it('is beside it, on into the next row, or in the row over it or under it, as they are seen', () => {
    const all = Array.from({ length: 7 }, (_, i) => i + 1);
    const laid = layAll(
      [{ pages: all, headed: false }],
      sizes(7),
      ONE,
      100,
      2 * ROOM.around + 3 * 87,
    );
    const by = (n: number) =>
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].map((arrow) => fromBy(laid, n, arrow));
    expect(by(1)).toEqual([null, 2, null, 4]);
    expect(by(3)).toEqual([2, 4, null, 6]);
    expect(by(5)).toEqual([4, 6, 2, 7]);
    expect(by(7)).toEqual([6, null, 4, null]);
    // The first of a book bound at the right stands at the right of the second.
    const right = layAll(
      [{ pages: [1, 2, 3, 4], headed: false }],
      sizes(4),
      { ...TWO, boundRight: true },
      100,
      600,
    );
    expect(['ArrowLeft', 'ArrowRight'].map((arrow) => fromBy(right, 1, arrow))).toEqual([2, 4]);
  });
});

describe('the page in the middle', () => {
  const at = (across: number) =>
    layAll(
      [{ pages: Array.from({ length: 60 }, (_, i) => i + 1), headed: false }],
      sizes(60),
      ONE,
      100,
      2 * ROOM.around + across * 67 + (across - 1) * ROOM.between,
    );

  it('is one of the row there, that which is marked before others, and stays where it is as the rows are longer', () => {
    const laid = at(5);
    const top = topOf(laid, 31)! - 150;
    expect(middleOf(laid, top, 400)?.n).toBe(33);
    expect(middleOf(laid, top, 400, 32)?.n).toBe(32);
    const middle = middleOf(laid, top, 400)!;
    for (const across of [3, 7]) {
      const other = at(across);
      const to = scrolledTo(other, middle, 400)!;
      expect(topOf(other, 33)! - to).toBe(topOf(laid, 33)! - top);
    }
    // A page that is not among those shown is nowhere, and there is none where none are.
    expect(scrolledTo(laid, { n: 99, off: 0 }, 400)).toBeNull();
    expect(middleOf(layAll([], [], ONE, 100, 500), 0, 400)).toBeNull();
  });
});
