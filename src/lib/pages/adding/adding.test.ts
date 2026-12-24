import { describe, expect, it } from 'vitest';
import type { PageMap } from '$lib/api/pages';
import { edgesOn } from '../snapping';
import { AWAY, drawnBetween, isDrawn, LINE, saidOf, SHAPE_GROUND, sizeWords } from './adding';

/** A page at the right of 400 by 600 points, with its running text in two columns. */
const map: PageMap = {
  number: 3,
  stamp: 1,
  left: false,
  design: 'text',
  margins: { inner: 50, outer: 40, top: 60, foot: 70 },
  boxes: [
    {
      name: 'text',
      carries: 'text',
      x: 50,
      y: 60,
      width: 310,
      height: 470,
      columns: [
        [50, 150],
        [210, 150],
      ],
      things: [],
    },
  ],
};
const page = { width: 400, height: 600 };
const edges = edgesOn(map, page);

describe('what is drawn between two points', () => {
  it('is a box from corner to corner, whichever way it was drawn', () => {
    const drawn = drawnBetween('box', { x: 300, y: 300 }, { x: 100, y: 120 }, edges, 0, page);
    expect(drawn.rect).toEqual({ x: 100, y: 120, width: 200, height: 180 });
    expect(drawn.held).toEqual({ xs: [], ys: [] });
    expect(drawn.upright).toBeUndefined();
  });

  it('takes hold of the edges near its sides, and says which', () => {
    // Near the start of the second column and the top margin.
    const drawn = drawnBetween('shape', { x: 213, y: 57 }, { x: 330, y: 200 }, edges, 5, page);
    expect(drawn.rect).toEqual({ x: 210, y: 60, width: 120, height: 140 });
    expect(drawn.held).toEqual({ xs: [210], ys: [60] });
  });

  it('stays on its page', () => {
    const drawn = drawnBetween('box', { x: 380, y: 580 }, { x: 900, y: -40 }, edges, 0, page);
    expect(drawn.rect).toEqual({ x: 380, y: 0, width: 20, height: 580 });
  });

  it('is a line lying where the pointer went farther across, as high as the line', () => {
    const drawn = drawnBetween('line', { x: 52, y: 300 }, { x: 198, y: 310 }, edges, 5, page);
    expect(drawn.upright).toBe(false);
    expect(drawn.rect).toEqual({ x: 50, y: 300, width: 150, height: LINE });
    expect(drawn.held.xs).toEqual([50, 200]);
  });

  it('is a line upright where it went farther down, in the room between two columns', () => {
    const drawn = drawnBetween('line', { x: 205, y: 62 }, { x: 207, y: 400 }, edges, 3, page);
    expect(drawn.upright).toBe(true);
    expect(drawn.rect).toEqual({ x: 205, y: 60, width: LINE, height: 340 });
    expect(drawn.held).toEqual({ xs: [], ys: [60] });
  });

  it('has the form it is given, as large as the pointer went the one way or the other, on its page', () => {
    const from = { x: 100, y: 300 };
    const of = (to: { x: number; y: number }, form: number, near = 0) =>
      drawnBetween('box', from, to, edges, near, page, form).rect;
    expect(of({ x: 200, y: 340 }, 1)).toEqual({ x: 100, y: 300, width: 100, height: 100 });
    expect(of({ x: 90, y: 200 }, 2)).toEqual({ x: 50, y: 200, width: 50, height: 100 });
    // The side by which it is made larger takes hold of an edge.
    expect(of({ x: 197, y: 340 }, 1, 5)).toEqual({ x: 100, y: 300, width: 100, height: 100 });
    expect(of({ x: 390, y: 900 }, 4)).toEqual({ x: 100, y: 300, width: 75, height: 300 });
  });

  it('is nothing where it was only clicked', () => {
    expect(
      isDrawn(drawnBetween('box', { x: 100, y: 100 }, { x: 101, y: 140 }, edges, 0, page)),
    ).toBe(false);
    expect(
      isDrawn(drawnBetween('line', { x: 100, y: 100 }, { x: 101, y: 101 }, edges, 0, page)),
    ).toBe(false);
    expect(
      isDrawn(drawnBetween('line', { x: 100, y: 100 }, { x: 160, y: 101 }, edges, 0, page)),
    ).toBe(true);
  });
});

describe('what a box that is drawn says', () => {
  const drawn = drawnBetween('box', { x: 100, y: 120 }, { x: 300, y: 300 }, edges, 0, page);
  const place = { inner: 50, top: 60, width: 200, height: 180 };

  it('is a box that contains nothing yet, and is seen, with a place of its own', () => {
    expect(saidOf('box', drawn, map, page)).toEqual({
      carries: 'nothing',
      ...place,
      empty: true,
      away: AWAY.box,
    });
  });

  it('is a shape with a ground, square at first', () => {
    expect(saidOf('shape', drawn, map, page)).toMatchObject({
      carries: 'nothing',
      empty: true,
      ground: SHAPE_GROUND,
      shape: 'square',
    });
  });

  it('is a line at the top of a box as high as it, or at its start where it stands upright', () => {
    const lying = drawnBetween('line', { x: 100, y: 300 }, { x: 300, y: 300 }, edges, 0, page);
    expect(saidOf('line', lying, map, page)).toMatchObject({
      carries: 'nothing',
      empty: true,
      height: LINE,
      border: '@text',
      borderWidth: LINE,
      borderSides: 'top',
    });
    const upright = drawnBetween('line', { x: 100, y: 100 }, { x: 100, y: 300 }, edges, 0, page);
    expect(saidOf('line', upright, map, page)).toMatchObject({ width: LINE, borderSides: 'start' });
  });

  it('is an image that names its figure, as high as that comes to', () => {
    const { height: _, ...wide } = place;
    expect(saidOf('picture', drawn, map, page, 'f1')).toEqual({
      carries: { figure: 'f1' },
      ...wide,
      away: AWAY.picture,
    });
  });
});

describe('the size while it is drawn', () => {
  it('is in whole millimetres, of a line its length', () => {
    const box = drawnBetween('box', { x: 0, y: 0 }, { x: 102, y: 164.4 }, edges, 0, page);
    expect(sizeWords(box)).toBe('36 × 58 mm');
    const line = drawnBetween('line', { x: 0, y: 10 }, { x: 72, y: 12 }, edges, 0, page);
    expect(sizeWords(line)).toBe('25 mm');
  });
});
