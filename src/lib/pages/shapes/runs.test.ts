import { describe, expect, it } from 'vitest';
import type { Shape, ShapeRun } from '$lib/api/pages';
import {
  awayFrom,
  boxed,
  endsOf,
  handled,
  inSteps,
  isOpen,
  isSmooth,
  nearest,
  pathOf,
  placed,
  reachOf,
  roomOf,
  turnedOver,
  without,
  withPoint,
} from './runs';

const ROOM = { x: 100, y: 50, width: 200, height: 100 };
const round = placed('round', ROOM);
const line = (open = true): ShapeRun => ({
  ...(open ? { open } : {}),
  points: [
    { x: 0, y: 0 },
    { x: 30, y: 40 },
  ],
});

describe('a shape as runs of points', () => {
  it('has the points of what it was, where that stands', () => {
    expect(placed('square', ROOM)[0].points).toEqual([
      { x: 100, y: 50 },
      { x: 300, y: 50 },
      { x: 300, y: 150 },
      { x: 100, y: 150 },
    ]);
    // Round corners are curves, and a round one is four of them that reach as far as it.
    const [corners] = placed('square', ROOM, 10);
    expect(corners.points).toHaveLength(8);
    expect(reachOf([corners])).toEqual(ROOM);
    expect(round[0].points).toHaveLength(4);
    expect(round[0].points.every(isSmooth)).toBe(true);
    const reach = reachOf(round)!;
    expect(reach.x).toBeCloseTo(100);
    expect(reach.width).toBeCloseTo(200);
  });

  it('is a line where nothing lies within it', () => {
    expect(isOpen('square')).toBe(false);
    expect(isOpen({ runs: [line()] })).toBe(true);
    expect(isOpen({ runs: [line(false)] })).toBe(true);
    expect(isOpen({ runs: round })).toBe(false);
    expect(endsOf({ runs: [line()] })).toEqual(line().points);
    expect(endsOf({ runs: withPoint([line()], { run: 0, nth: 0 }, 0.5) })).toBeNull();
  });

  it('fills a box, a line with its own thickness, and comes out where it was put', () => {
    const { rect, shape } = boxed([line()], 2)!;
    expect(rect).toEqual({ x: -1, y: -1, width: 32, height: 42 });
    expect(placed(shape, roomOf(shape, rect, 2))).toEqual([line()]);
    // One that lies flat has no height to be a part of.
    const flat: ShapeRun = {
      open: true,
      points: [
        { x: 10, y: 5 },
        { x: 60, y: 5 },
      ],
    };
    const lying = boxed([flat], 1)!;
    expect(lying.rect).toEqual({ x: 9.5, y: 4.5, width: 51, height: 1 });
    expect(placed(lying.shape, roomOf(lying.shape, lying.rect, 1))).toEqual([flat]);
  });

  it('stays where it is seen when it is turned, though its box has another middle', () => {
    // A point at the right of a square that stands turned a quarter is dragged on to the right of it, down on the page.
    const was = { x: 0, y: 0, width: 100, height: 100 };
    const runs = placed('square', { ...was, width: 140 });
    const { rect } = boxed(runs, 0, { was, turn: 90 })!;
    // Its middle was in the middle of the page, and is twenty further down.
    expect(rect.x + rect.width / 2).toBeCloseTo(50);
    expect(rect.y + rect.height / 2).toBeCloseTo(70);
  });
});

describe('what is done to the points of a shape', () => {
  it('leaves the outline as it is where a point is put on it', () => {
    const near = nearest(round, { x: 290, y: 60 })!;
    const more = withPoint(round, near, near.t);
    expect(more[0].points).toHaveLength(5);
    for (const at of [
      { x: 280, y: 60 },
      { x: 120, y: 140 },
      { x: 200, y: 100 },
    ])
      expect(nearest(more, at)!.away).toBeCloseTo(nearest(round, at)!.away, 3);
    expect(pathOf(withPoint([line()], { run: 0, nth: 0 }, 0.5))).toBe('M0 0L15 20L30 40');
  });

  it('makes a corner smooth and a smooth point a corner', () => {
    const of = { run: 0, nth: 1 };
    const corner = turnedOver(round, of);
    expect(corner[0].points[1]).toEqual({ x: 300, y: 100 });
    expect(isSmooth(turnedOver(corner, of)[0].points[1])).toBe(true);
  });

  it('turns the other handle with one, unless that is moved alone', () => {
    const of = { run: 0, nth: 0 };
    const at = round[0].points[0];
    const to = { x: at.x, y: at.y - 30 };
    const [together] = handled(round, of, 'out', to);
    expect(together.points[0].in!.x).toBeCloseTo(at.x);
    expect(together.points[0].in!.y).toBeGreaterThan(at.y);
    const [alone] = handled(round, of, 'out', to, true);
    expect(alone.points[0].in).toEqual(at.in);
  });

  it('takes points away, as long as something is left to be seen', () => {
    const square = placed('square', ROOM);
    expect(without(square, new Set(['0:1']))[0].points).toHaveLength(3);
    expect(without(square, new Set(['0:1', '0:2']))).toEqual(square);
    expect(without([line()], new Set(['0:1']))).toEqual([line()]);
  });
});

describe('where a pointer is', () => {
  it('is kept in steps about another point', () => {
    expect(inSteps({ x: 0, y: 0 }, { x: 100, y: 8 }, 15).y).toBe(0);
    const { x, y } = inSteps({ x: 0, y: 0 }, { x: 60, y: 50 }, 45);
    expect(x).toBeCloseTo(y);
  });

  it('is so far from a line as that is seen, and not from the room it has', () => {
    const shape: Shape = {
      runs: [
        {
          open: true,
          points: [
            { x: 0, y: 0 },
            { x: 1, y: 1 },
          ],
        },
      ],
    };
    const box = { x: 0, y: 0, width: 100, height: 100 };
    expect(awayFrom(shape, box, { x: 50, y: 50 })).toBeCloseTo(0);
    expect(awayFrom(shape, box, { x: 90, y: 10 })).toBeCloseTo(80 / Math.SQRT2);
  });
});
