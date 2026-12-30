import { beforeEach, describe, expect, it } from 'vitest';
import { Freeform } from './drawing-freeform.svelte';

describe('a shape drawn point by point', () => {
  let of: Freeform;
  const click = (x: number, y: number, straight = false) => {
    const done = of.press(2, { x, y }, 5, straight);
    of.up();
    return done;
  };
  beforeEach(() => (of = new Freeform()));

  it('is closed by a click on its first point', () => {
    for (const [x, y] of [
      [10, 10],
      [60, 10],
      [60, 60],
    ])
      expect(click(x, y)).toBeNull();
    expect(of.page).toBe(2);
    expect(click(12, 11)).toEqual({
      points: [
        { x: 10, y: 10 },
        { x: 60, y: 10 },
        { x: 60, y: 60 },
      ],
    });
  });

  it('is ended open by a click on its last point, and by nothing before there is a line', () => {
    expect(click(10, 10)).toBeNull();
    expect(click(10, 10)).toBeNull();
    expect(of.points).toHaveLength(1);
    click(60, 10);
    // There and back is no shape.
    expect(click(10, 10)).toBeNull();
    expect(of.points).toHaveLength(3);
    of.back();
    expect(click(60, 10)).toEqual({
      open: true,
      points: [
        { x: 10, y: 10 },
        { x: 60, y: 10 },
      ],
    });
  });

  it('has a curve through a point that is dragged, with a handle to each side', () => {
    click(10, 10);
    of.press(2, { x: 60, y: 10 }, 5);
    of.move({ x: 61, y: 10 }, 3);
    expect(of.points[1]).toEqual({ x: 60, y: 10 });
    of.move({ x: 80, y: 30 }, 3);
    of.up();
    expect(of.end()?.points[1]).toEqual({
      x: 60,
      y: 10,
      in: { x: 40, y: -10 },
      out: { x: 80, y: 30 },
    });
  });

  it('keeps to steps with Shift, and gives its last point back', () => {
    click(10, 10);
    click(110, 14, true);
    expect(of.points[1].y).toBe(10);
    of.back();
    of.back();
    expect([of.page, of.points]).toEqual([null, []]);
    expect(of.end()).toBeNull();
  });
});
