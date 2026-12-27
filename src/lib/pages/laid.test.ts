import { describe, expect, it } from 'vitest';
import { PX_PER_PT } from '$lib/ui/zoom';
import {
  AROUND,
  drawnOn,
  followed,
  lay,
  pageAt,
  pageInView,
  placeAt,
  pointOf,
  roomForTwo,
  scaleOf,
  seen,
} from './laid';

const book = { width: 400, height: 600 };
const pages = (n: number, size = book) => Array.from({ length: n }, () => size);

describe('pages laid out', () => {
  it('stand one under another in the middle of the view', () => {
    const laid = lay(pages(3), 1, false, 1000);
    expect(laid.lefts).toEqual([300, 300, 300]);
    expect(laid.tops).toEqual([24, 24 + 624, 24 + 2 * 624]);
    expect(laid.height).toBe(3 * 600 + 2 * AROUND.between + 2 * AROUND.top);
    expect(laid.width).toBe(1000);
  });

  it('lie open as a book: the first alone at the right, the others two and two, joined at the spine', () => {
    const laid = lay(pages(6), 1, true, 1000);
    expect(laid.rows.map((r) => [r.first, r.last])).toEqual([
      [0, 0],
      [1, 2],
      [3, 4],
      [5, 5],
    ]);
    expect(laid.lefts).toEqual([500, 100, 500, 100, 500, 100]);
    // The last, where it has none to face, stands at the left.
    expect(laid.tops[1]).toBe(laid.tops[2]);
    expect(laid.tops[3]).toBe(laid.tops[2] + 624);
  });

  it('keep the spine in the middle where pages are of different sizes, and a row is as high as the higher', () => {
    const laid = lay([book, book, { width: 600, height: 400 }], 1, true, 2000);
    expect(laid.lefts[1] + laid.widths[1]).toBe(1000);
    expect(laid.lefts[2]).toBe(1000);
    expect(laid.rows[1].height).toBe(600);
  });

  it('are never a pixel wider than the view they are fitted to', () => {
    const odd = { width: 383, height: 595 };
    for (let width = 300; width < 1400; width++)
      for (const two of [false, true]) {
        const room = { width, height: 700 };
        const laid = lay(pages(3, odd), scaleOf('width', pages(3, odd), two, room), two, width);
        expect(laid.width).toBe(width);
      }
  });

  it('are as wide as they are where the view is narrower, with the room at their sides', () => {
    const laid = lay(pages(1), 2, false, 500);
    expect(laid.width).toBe(800 + 2 * AROUND.side);
    expect(laid.lefts[0]).toBe(AROUND.side);
  });
});

describe('how large pages are shown', () => {
  const room = { width: 1000, height: 700 };
  it('is as on paper where nothing was chosen, and smaller where there is no room', () => {
    expect(scaleOf(null, pages(2), false, room)).toBe(PX_PER_PT);
    expect(scaleOf(null, pages(2), false, { width: 448, height: 700 })).toBe(1);
    expect(scaleOf(null, pages(3), true, { width: 448, height: 700 })).toBe(0.5);
  });
  it('is as wide as the view, or whole in it, where that was chosen', () => {
    expect(scaleOf('width', pages(1), false, { width: 848, height: 100 })).toBe(2);
    expect(scaleOf('page', pages(1), false, { width: 848, height: 648 })).toBe(1);
    expect(scaleOf('page', pages(1), false, { width: 248, height: 2000 })).toBe(0.5);
    expect(scaleOf(1.5, pages(1), false, room)).toBe(1.5 * PX_PER_PT);
  });
  it('is one for all pages: the widest is what has to fit', () => {
    const mixed = [book, { width: 800, height: 400 }];
    expect(scaleOf('width', mixed, false, { width: 848, height: 700 })).toBe(1);
  });
  it('has room for two pages only where they can be read', () => {
    expect(roomForTwo(pages(2), { width: 1200, height: 700 })).toBe(true);
    expect(roomForTwo(pages(2), { width: 600, height: 700 })).toBe(false);
  });
});

describe('the pages that are seen', () => {
  it('are those in view, with two before and two after', () => {
    const laid = lay(pages(20), 1, false, 500);
    const found = seen(laid, laid.tops[9] + 10, laid.tops[10] + 10);
    expect(found.view).toEqual([10, 11]);
    expect(found.near).toEqual([8, 9, 10, 11, 12, 13]);
    expect(seen(laid, 0, 100).near).toEqual([1, 2, 3]);
    expect(seen(laid, 1e6, 1e6 + 100).view).toEqual([20]);
    expect(seen(lay([], 1, false, 500), 0, 100)).toEqual({ view: [], near: [] });
  });
  it('are by two and two where they face each other', () => {
    const laid = lay(pages(20), 1, true, 1000);
    const found = seen(laid, laid.tops[5], laid.tops[5] + 10);
    expect(found.view).toEqual([6, 7]);
    expect(found.near).toEqual([4, 5, 6, 7, 8, 9]);
  });
});

describe('a place on a page', () => {
  it('is found again when the pages are shown larger, or two and two', () => {
    const small = lay(pages(10), 0.5, false, 500);
    const large = lay(pages(10), 2, true, 2000);
    const place = placeAt(small, 250, small.tops[4] + 75);
    expect(place).toEqual({ page: 5, x: 0.5, y: 0.25 });
    expect(pointOf(large, place)).toEqual({
      x: large.lefts[4] + 400,
      y: large.tops[4] + 300,
    });
    expect(pointOf(small, { page: 99, x: 0, y: 1 }).y).toBe(small.tops[9] + small.heights[9]);
  });
  it('is on the page at that side of the spine', () => {
    const laid = lay(pages(5), 1, true, 1000);
    expect(placeAt(laid, 499, laid.tops[1]).page).toBe(2);
    // On the spine, the first of the two.
    expect(placeAt(laid, 500, laid.tops[1]).page).toBe(2);
    expect(placeAt(laid, 510, laid.tops[1]).page).toBe(3);
    // Beside the first, where no page is, the nearest edge.
    expect(placeAt(laid, 100, laid.tops[0])).toEqual({ page: 1, x: 0, y: 0 });
  });
  it('is between two pages at the foot of the one before', () => {
    const laid = lay(pages(3), 1, false, 500);
    expect(placeAt(laid, 250, laid.tops[1] - 3)).toEqual({ page: 1, x: 0.5, y: 1 });
    expect([pageAt(laid, 250, laid.tops[1] - 3), pageAt(laid, 250, laid.tops[1])]).toEqual([
      null,
      2,
    ]);
  });
});

describe('the page that is drawn on', () => {
  const laid = lay(pages(5), 1, true, 1000);
  const top = laid.tops[1];
  const on = (x: number, y: number, x2: number, y2: number) =>
    drawnOn(laid, { x, y }, { x: x2, y: y2 }, 6);

  it('is that where it was begun, also over the spine', () => {
    expect(on(200, top + 50, 200, top + 50)).toBe(2);
    expect(on(200, top + 50, 800, top + 90)).toBe(2);
    expect(on(800, top + 50, 200, top + 90)).toBe(3);
  });

  it('is, begun beside the pages, the nearest that it goes over', () => {
    expect(on(80, top - 5, 90, top + 10)).toBeNull();
    expect(on(80, top - 5, 300, top + 300)).toBe(2);
    expect(on(80, top - 5, 950, top + 620)).toBe(2);
    expect(on(910, top - 5, 850, top + 300)).toBe(3);
    // Down from between two pages it is on the lower, though the upper is as near.
    expect(on(200, top - 12, 300, top + 100)).toBe(2);
  });

  it('is not one that it only begins at the edge of', () => {
    expect(on(499, top + 50, 700, top + 90)).toBe(3);
    // A line that lies has no height.
    expect(on(499, top + 50, 700, top + 50)).toBe(3);
  });
});

describe('the page in view', () => {
  const laid = lay(pages(10), 1, false, 500);
  it('is the one in the middle, and the last at the foot', () => {
    expect(pageInView(laid, 0, 700)).toBe(1);
    expect(pageInView(laid, laid.tops[3] - 100, 700)).toBe(4);
    expect(pageInView(laid, laid.height - 700, 700)).toBe(10);
    expect(pageInView(lay([], 1, false, 500), 0, 700)).toBe(0);
  });
  it('is the one asked for while it is seen', () => {
    const small = lay(pages(10), 0.2, false, 500);
    expect(pageInView(small, small.height - 700, 700, 8)).toBe(8);
    expect(pageInView(laid, 0, 700, 8)).toBe(1);
  });
  it('is the left of two that face each other', () => {
    const two = lay(pages(10), 1, true, 1000);
    expect(pageInView(two, two.tops[3], 600)).toBe(4);
  });
});

describe('the page that is read, when the pages are made anew', () => {
  const made = (...stamps: number[]) => stamps.map((stamp) => ({ stamp }));
  it('is the one that looks the same, where pages came or went before it', () => {
    expect(followed(made(1, 2, 3, 4), made(1, 9, 2, 3, 4), 3)).toBe(4);
    expect(followed(made(1, 2, 3, 4), made(1, 3, 4), 4)).toBe(3);
    expect(followed(made(1, 2, 3, 4), made(1, 2, 3, 4), 2)).toBe(2);
  });
  it('is not another that looked the same before, as one of several that are empty, where none came or went', () => {
    expect(followed(made(1, 1, 1), made(1, 1, 5), 3)).toBe(3);
    // One that was moved is found where it is now.
    expect(followed(made(1, 2, 3, 4), made(1, 3, 2, 4), 3)).toBe(2);
    expect(followed(made(1, 2, 2, 4), made(1, 2, 4), 3)).toBe(2);
  });
  it('is the one its text is found on, where every page after looks otherwise', () => {
    expect(followed(made(1, 2, 3), made(1, 7, 8, 9), 3, 4)).toBe(4);
    expect(followed(made(1, 2, 3), made(1, 7, 8, 3), 3, 2)).toBe(4);
  });
  it('is the one of its number where it looks otherwise, or the last', () => {
    expect(followed(made(1, 2, 3), made(1, 8, 3), 2)).toBe(2);
    expect(followed(made(1, 2, 3), made(1), 3)).toBe(1);
    expect(followed([], made(1, 2, 3), 2)).toBe(2);
  });
});
