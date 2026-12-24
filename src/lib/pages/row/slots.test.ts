import { describe, expect, it } from 'vitest';
import { AROUND, lay } from '../laid';
import { nearestTo, slotsIn } from './slots';

const pages = Array.from({ length: 3 }, () => ({ width: 100, height: 200 }));
const half = AROUND.between / 2;

describe('where a page that is dragged can be let go', () => {
  it('is over the page it would stand before, or under the last', () => {
    const laid = lay(pages, 1, false, 500);
    const slots = slotsIn(laid, [1, 3, 4], { single: true });
    expect(slots.map(({ to, y }) => [to, y])).toEqual([
      [1, laid.tops[0] - half],
      [3, laid.tops[2] - half],
      [4, laid.tops[2] + 200 + half],
    ]);
    expect(slots.every(({ x, width }) => x === laid.lefts[0] && width === 100)).toBe(true);
    expect(nearestTo(slots, laid.lefts[0] + 50, laid.tops[2] + 20)?.to).toBe(3);
    expect(nearestTo([], 0, 0)).toBeNull();
  });

  it('is beside it where two face each other, at the side it is read from', () => {
    const sides = { single: false };
    const laid = lay(pages, 1, true, 500, sides);
    // The first alone at the right, and the second and the third at the spine.
    const x = (to: number[], of = sides, at = laid) => slotsIn(at, to, of).map((slot) => slot.x);
    expect(x([1, 2, 3, 4])).toEqual([
      laid.lefts[0],
      laid.lefts[1] - half,
      laid.lefts[2],
      laid.lefts[2] + 100 + half,
    ]);
    const back = { single: false, boundRight: true };
    const other = lay(pages, 1, true, 500, back);
    expect(x([1, 2, 3], back, other)).toEqual([
      other.lefts[0] + 100 + half,
      other.lefts[0],
      other.lefts[2] + 100 + half,
    ]);
  });
});
