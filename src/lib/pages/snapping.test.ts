import { describe, expect, it } from 'vitest';
import type { PageMap } from '$lib/api/pages';
import { edgesOn, held, heldWhole, linesAt } from './snapping';

const map: PageMap = {
  number: 2,
  stamp: 1,
  left: true,
  design: 'text',
  margins: { inner: 50, outer: 40, top: 60, foot: 70 },
  boxes: [
    {
      name: 'text',
      carries: 'text',
      x: 40,
      y: 60,
      width: 310,
      height: 470,
      columns: [
        [40, 150],
        [200, 150],
      ],
      things: [
        {
          kind: 'picture',
          place: { element: 'a', steps: [{ block: 1 }] },
          style: 'figure',
          x: 200,
          y: 100,
          width: 150,
          height: 80,
        },
        {
          kind: 'text',
          place: { element: 'a', steps: [{ block: 0 }] },
          style: 'text',
          x: 40,
          y: 60,
          width: 150,
          height: 30,
        },
      ],
    },
    { name: 'aside', carries: 'nothing', x: 360, y: 200, width: 30, height: 40, things: [] },
  ],
};
const page = { width: 400, height: 600 };

describe('the edges of a page', () => {
  it('are its margins, its boxes with their columns, and its pictures', () => {
    const { xs, ys } = edgesOn(map, page);
    // At the left the outer margin is at the left.
    expect(xs).toEqual([40, 190, 200, 350, 360, 390]);
    expect(ys).toEqual([60, 100, 180, 200, 240, 530]);
    // And the middles of the page and of the boxes.
    expect(edgesOn(map, page).middles).toEqual({ xs: [195, 200, 375], ys: [220, 295, 300] });
  });

  it('are the ends and the sides of a line that lies, and none of one aslant', () => {
    const shape = { runs: [{ open: true, points: [] }] };
    const drawn = { carries: 'nothing' as const, shape, things: [] };
    const lying = { ...drawn, name: 'line', x: 99.5, y: 300, width: 51, height: 1 };
    const aslant = { ...drawn, name: 'aslant', x: 210, y: 400, width: 60, height: 70 };
    const { xs, ys } = edgesOn({ ...map, boxes: [lying, aslant] }, page);
    expect([xs, ys]).toEqual([
      [40, 100, 150, 350],
      [60, 300, 301, 530],
    ]);
  });

  it('are without those of the box that is moved', () => {
    expect(edgesOn(map, page, 'aside').xs).toEqual([40, 190, 200, 350]);
  });
});

describe('taking hold', () => {
  const edges = edgesOn(map, page);

  it('brings a length to the nearest edge that is near enough', () => {
    expect([held(194, edges.xs, 5), held(196, edges.xs, 5), held(120, edges.xs, 5)]).toEqual([
      190, 200, 120,
    ]);
  });

  it('moves a box whole to where one of its sides meets an edge', () => {
    // Its right side is nearer an edge than its left.
    expect(heldWhole({ x: 46, y: 300, width: 142, height: 50 }, edges, 5)).toEqual({
      x: 48,
      y: 300,
      width: 142,
      height: 50,
    });
    expect(heldWhole({ x: 43, y: 62, width: 100, height: 50 }, edges, 5)).toMatchObject({
      x: 40,
      y: 60,
    });
  });

  it('tells which edges and middles something stands at', () => {
    expect(linesAt({ x: 40, y: 270, width: 320, height: 50 }, edges)).toEqual({
      ...{ xs: [40, 360, 200], ys: [295] },
    });
  });
});
