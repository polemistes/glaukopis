import { describe, expect, it } from 'vitest';
import type { PageMap } from '$lib/api/pages';
import { edgesOn } from '../snapping';
import {
  AWAY,
  drawnBetween,
  drawnSaid,
  isDrawn,
  LINE,
  saidOf,
  SHAPE_GROUND,
  sizeWords,
} from './adding';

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
    expect(drawn.ends).toBeUndefined();
  });

  it('takes hold of the edges near its sides, and says which', () => {
    // Near the start of the second column and the top margin.
    const drawn = drawnBetween('shape', { x: 213, y: 57 }, { x: 330, y: 200 }, edges, 5, page);
    expect(drawn.rect).toEqual({ x: 210, y: 60, width: 120, height: 140 });
    expect(drawn.held).toEqual({ xs: [210], ys: [60] });
  });

  it('takes hold where it was begun, where it was, and of nothing where it goes with Alt', () => {
    const by = (from: number, to: number) =>
      drawnBetween('box', { x: 213, y: 57 }, { x: 358, y: 200 }, edges, { from, to }, page).rect;
    expect(by(5, 5)).toMatchObject({ x: 210, y: 60, width: 150 });
    expect(by(5, 0)).toMatchObject({ x: 210, y: 60, width: 148 });
    expect(by(0, 5)).toMatchObject({ x: 213, y: 57, width: 147 });
    // A line that nearly lies does not lie then.
    const line = drawnBetween(
      'line',
      { x: 52, y: 300 },
      { x: 98, y: 304 },
      edges,
      { from: 0, to: 0 },
      page,
    );
    expect(line.ends![1]).toEqual({ x: 98, y: 304 });
  });

  it('stays on its page', () => {
    const drawn = drawnBetween('box', { x: 380, y: 580 }, { x: 900, y: -40 }, edges, 0, page);
    expect(drawn.rect).toEqual({ x: 380, y: 0, width: 20, height: 580 });
  });

  it('begins and ends as far past its page as that is printed, where it goes beside it', () => {
    const cut = { ...page, past: 9 };
    const over = (paper: typeof cut & { facing?: { left: boolean; width: number } }) =>
      drawnBetween('box', { x: -50, y: -30 }, { x: 460, y: 700 }, edges, 5, paper).rect;
    expect(over(cut)).toEqual({ x: -9, y: -9, width: 418, height: 618 });
    // Over the spine as far as the pointer goes on the page that faces it.
    expect(over({ ...cut, facing: { left: false, width: 400 } })).toMatchObject({
      x: -9,
      width: 469,
    });
    // An image keeps its form, and is as wide as the page is printed.
    const wide = drawnBetween('box', { x: -50, y: -30 }, { x: 460, y: 700 }, edges, 5, cut, 0.5);
    expect(wide.rect).toEqual({ x: -9, y: -9, width: 418, height: 209 });
  });

  it('is a line from one point to the other, as large as it reaches with its own thickness', () => {
    const drawn = drawnBetween('line', { x: 100, y: 300 }, { x: 180, y: 240 }, edges, 5, page);
    expect(drawn.ends).toEqual([
      { x: 100, y: 300 },
      { x: 180, y: 240 },
    ]);
    expect(drawn.rect).toEqual({ x: 99.5, y: 239.5, width: 80 + LINE, height: 60 + LINE });
  });

  it('is a line that lies or stands upright where it nearly does, and holds to edges by its ends', () => {
    const lying = drawnBetween('line', { x: 52, y: 300 }, { x: 198, y: 304 }, edges, 5, page);
    expect(lying.rect).toEqual({ x: 49.5, y: 299.5, width: 150 + LINE, height: LINE });
    expect(lying.held.xs).toEqual([50, 200]);
    const upright = drawnBetween('line', { x: 205, y: 62 }, { x: 207, y: 400 }, edges, 3, page);
    expect(upright.ends).toEqual([
      { x: 205, y: 60 },
      { x: 205, y: 400 },
    ]);
  });

  it('is with Shift a line that lies, stands upright, or goes aslant between the two', () => {
    const to = (x: number, y: number) =>
      drawnBetween('line', { x: 100, y: 300 }, { x, y }, edges, 0, page, 1).ends![1];
    expect(to(200, 280).y).toBe(300);
    expect(to(110, 400).x).toBe(100);
    const aslant = to(160, 380);
    expect(aslant.x - 100).toBeCloseTo(aslant.y - 300);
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

  it('is a line that is an open shape, in the colour of the text', () => {
    const lying = drawnBetween('line', { x: 300, y: 300 }, { x: 100, y: 300 }, edges, 0, page);
    const said = saidOf('line', lying, map, page);
    expect(said).toEqual({
      carries: 'nothing',
      ...{ inner: 49.5, top: 239.5, width: 200 + LINE, height: LINE },
      empty: true,
      away: AWAY.line,
      border: '@text',
      borderWidth: LINE,
      shape: {
        runs: [
          {
            open: true,
            points: [
              { x: 1, y: 0 },
              { x: 0, y: 0 },
            ],
          },
        ],
      },
    });
  });

  it('is of what is drawn point by point a shape with a ground, where it is closed', () => {
    const points = [
      { x: 100, y: 100 },
      { x: 200, y: 100, out: { x: 240, y: 100 } },
      { x: 200, y: 200, in: { x: 240, y: 200 } },
    ];
    const closed = drawnSaid([{ points }], map, page)!;
    expect(closed).toMatchObject({
      inner: 50,
      top: 40,
      height: 100,
      width: 130,
      ground: SHAPE_GROUND,
    });
    expect(closed.border).toBeUndefined();
    const open = drawnSaid([{ open: true, points }], map, page)!;
    expect(open).toMatchObject({ width: 130 + LINE, border: '@text' });
    expect(open.ground).toBeUndefined();
  });

  it('is an image, as high as that comes to', () => {
    const { height: _, ...wide } = place;
    expect(saidOf('picture', drawn, map, page)).toEqual({
      carries: 'nothing',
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
