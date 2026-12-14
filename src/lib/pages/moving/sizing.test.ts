import { describe, expect, it } from 'vitest';
import type { PageMap } from '$lib/api/pages';
import { dragged, LEAST_BOX, placeOf, sidesOf } from './sizing';

const none = { xs: [], ys: [] };
const rect = { x: 100, y: 200, width: 120, height: 80 };

describe('a box dragged', () => {
  it('by its inside moves whole, its size kept', () => {
    expect(dragged(rect, 'whole', [15, -20], none, 4)).toEqual({ ...rect, x: 115, y: 180 });
  });

  it('by a side or a corner moves that alone, and the opposite stays', () => {
    expect(dragged(rect, 'left', [-10, 30], none, 4)).toEqual({ ...rect, x: 90, width: 130 });
    expect(dragged(rect, 'foot', [50, 12], none, 4)).toEqual({ ...rect, height: 92 });
    expect(dragged(rect, 'top-right', [10, 10], none, 4)).toEqual({
      x: 100,
      y: 210,
      width: 130,
      height: 70,
    });
  });

  it('takes hold of an edge that is near, and not of one that is far', () => {
    const edges = { xs: [50, 233], ys: [300] };
    expect(dragged(rect, 'right', [10, 0], edges, 4).width).toBe(133);
    expect(dragged(rect, 'right', [3, 0], edges, 4).width).toBe(123);
    // Moved whole, the side that is nearest an edge meets it.
    expect(dragged(rect, 'whole', [0, 18], edges, 4)).toEqual({ ...rect, y: 220 });
  });

  it('is never made smaller than a little', () => {
    expect(dragged(rect, 'right', [-500, 0], none, 4).width).toBeCloseTo(LEAST_BOX);
    expect(dragged(rect, 'top', [0, 500], none, 4).y).toBeCloseTo(280 - LEAST_BOX);
  });
});

const right: Pick<PageMap, 'left' | 'margins'> = {
  left: false,
  margins: { inner: 50, outer: 40, top: 60, foot: 70 },
};
const page = { width: 400, height: 600 };

describe('where a box is then said to stand', () => {
  it('is told from each margin, the inner at the spine', () => {
    expect(sidesOf(right, page, rect)).toEqual({ inner: 50, outer: 140, top: 140, foot: 250 });
    // At the left of the spine the inner margin is at the right.
    expect(sidesOf({ ...right, left: true }, page, rect)).toMatchObject({ outer: 60, inner: 130 });
    // From the edges of the page where it says so.
    expect(sidesOf(right, page, rect, 'page')).toMatchObject({ inner: 100, top: 200 });
  });

  it('is said from the inner margin and the top where nothing else is said', () => {
    const said = { inner: 10, top: 20, width: 100, height: 50 };
    expect(placeOf(right, page, rect, said, false)).toEqual({
      inner: 50,
      top: 140,
      width: 120,
      height: 80,
    });
    // A box whose size is not said and is not made another keeps having it from what is in it.
    expect(placeOf(right, page, rect, { inner: 10, top: 20 }, false)).toEqual({
      inner: 50,
      top: 140,
    });
    expect(placeOf(right, page, rect, { inner: 10 }, true)).toMatchObject({
      width: 120,
      height: 80,
    });
  });

  it('keeps being said from the outer margin and the foot where it is so', () => {
    const said = { inner: null, outer: 5, top: null, foot: 10, width: 100, height: 50 };
    expect(placeOf(right, page, rect, said, false)).toEqual({
      outer: 140,
      foot: 250,
      width: 120,
      height: 80,
    });
  });

  it('keeps both sides where it is said by both and not by its width', () => {
    const said = { inner: 0, outer: 0, top: 0, height: 40 };
    expect(placeOf(right, page, rect, said, true)).toEqual({
      inner: 50,
      outer: 140,
      top: 140,
      height: 80,
    });
  });

  it('is from the edges of a page that has no margins', () => {
    expect(placeOf({ left: false }, page, rect, {}, true)).toEqual({
      from: 'page',
      inner: 100,
      top: 200,
      width: 120,
      height: 80,
    });
  });
});
