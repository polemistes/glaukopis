import { describe, expect, it } from 'vitest';
import type { PageMap } from '$lib/api/pages';
import { EDGE, edgeBy, standsAt } from './across';

describe('the view, scrolled while a box is dragged', () => {
  const view = { top: 100, bottom: 700 };

  it('is not scrolled with the pointer away from its edges', () => {
    expect(edgeBy(400, view)).toBe(0);
    expect(edgeBy(view.top + EDGE, view)).toBe(0);
  });

  it('is scrolled up near its top and down near its foot, faster the nearer', () => {
    expect(edgeBy(view.top + EDGE - 10, view)).toBe(-5);
    expect(edgeBy(view.top, view)).toBe(-EDGE / 2);
    expect(edgeBy(view.bottom - EDGE + 10, view)).toBe(5);
  });

  it('is scrolled no faster beyond its edge than at it', () => {
    expect(edgeBy(view.bottom + 200, view)).toBe(EDGE / 2);
    expect(edgeBy(view.top - 200, view)).toBe(-EDGE / 2);
  });
});

describe('a box dragged onto another page', () => {
  const size = { width: 120, height: 80 };
  const page = { width: 595, height: 842 };

  it('stands as large as it is, held by the point it was taken by', () => {
    const at = { page: 3, x: 200, y: 300 };
    expect(standsAt(at, { x: 20, y: 10 }, size, undefined, undefined, 2)).toEqual({
      x: 180,
      y: 290,
      width: 120,
      height: 80,
    });
  });

  it('takes hold of an edge of what is on that page, where its map is there', () => {
    const map: PageMap = {
      number: 3,
      stamp: 3,
      left: false,
      design: 'text',
      margins: { inner: 60, outer: 50, top: 70, foot: 80 },
      boxes: [{ name: 'text', carries: 'text', x: 60, y: 70, width: 485, height: 692, things: [] }],
    };
    const near = { page: 3, x: 82, y: 300 };
    expect(standsAt(near, { x: 20, y: 10 }, size, map, page, 4).x).toBe(60);
  });
});
