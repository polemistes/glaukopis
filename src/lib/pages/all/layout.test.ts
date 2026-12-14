import { describe, expect, it } from 'vitest';
import { layAll, nearest, ROOM, seenOf, slotsOf, topOf, unitsOf } from './layout';

const sizes = (count: number) => Array.from({ length: count }, () => ({ width: 400, height: 600 }));

describe('all pages laid out', () => {
  it('stand two that face each other together, the first alone at the right', () => {
    expect(unitsOf([1, 2, 3, 4, 5], false)).toEqual([[1], [2, 3], [4, 5]]);
    expect(unitsOf([3, 4, 5, 6], false)).toEqual([[3], [4, 5], [6]]);
    expect(unitsOf([1, 2, 3], true)).toEqual([[1], [2], [3]]);
    // Of those that are shown only some, two face each other only where both are.
    expect(unitsOf([2, 5], false)).toEqual([[2], [5]]);
  });

  it('as many in a row as the width holds, a group under its heading', () => {
    // Pages 100 high are 67 wide, two that face each other 134, with 20 between.
    const laid = layAll(
      [
        { pages: [1, 2, 3, 4, 5], headed: false },
        { pages: [6, 7, 8, 9], headed: true },
      ],
      sizes(9),
      false,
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
      true,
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
  const laid = layAll(
    [{ pages: [1, 2, 3, 4, 5, 6, 7], headed: false }],
    sizes(7),
    false,
    100,
    2000,
  );
  const at = (n: number) => laid.placed[laid.at.get(n)!];

  it('is before each page of its pages, at the spine before a right one, and after the last', () => {
    const slots = slotsOf(laid, [2, 3, 4, 5]);
    expect(slots.map((s) => s.to)).toEqual([2, 3, 4, 5, 6]);
    expect(slots[1].x).toBe(at(3).x);
    expect(slots[0].x).toBe(at(2).x - ROOM.between / 2);
    // After the fifth, a right page: past its edge.
    expect(slots[4].x).toBe(at(5).x + at(5).width + ROOM.between / 2);
  });

  it('is the place nearest the pointer', () => {
    const slots = slotsOf(laid, [2, 3, 4, 5]);
    expect(nearest(slots, at(4).x + 3, at(4).y + 20)?.to).toBe(4);
    expect(nearest(slots, at(5).x + at(5).width, at(5).y)?.to).toBe(6);
    expect(nearest([], 0, 0)).toBeNull();
  });
});
