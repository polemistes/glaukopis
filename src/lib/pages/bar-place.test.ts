import { describe, expect, it } from 'vitest';
import { barPlace, GAP } from './bar-place';

const bar = { width: 200, height: 50 };
const view = { left: 0, top: 1000, width: 800, height: 600 };
const of = (left: number, top: number, width: number, height: number) => ({
  left,
  top,
  width,
  height,
});

describe('where the bar stands', () => {
  it('over what is taken, its point at the middle of that', () => {
    const at = barPlace(of(300, 1300, 100, 14), bar, view);
    expect(at).toEqual({ left: 250, top: 1300 - GAP.of - 50, side: 'foot', point: 100 });
  });

  it('under it, where there is no room over it', () => {
    expect(barPlace(of(300, 1030, 100, 14), bar, view)).toMatchObject({
      top: 1044 + GAP.of,
      side: 'top',
    });
  });

  it('in the view, with its point still at what it is of', () => {
    const at = barPlace(of(10, 1300, 20, 14), bar, view);
    expect(at).toMatchObject({ left: GAP.view, point: 18 });
    expect(barPlace(of(770, 1300, 20, 14), bar, view)).toMatchObject({ left: 592, point: 182 });
  });

  it('by the place that was clicked, where what is taken is high', () => {
    // Also where there is room over it or under it: a page that begins or ends in the view.
    for (const top of [1100, 800])
      expect(barPlace(of(0, top, 100, 700), bar, view, { x: 50, y: 1300 })).toMatchObject({
        top: 1300 - GAP.of - 50,
        side: null,
      });
    const margin = of(0, 900, 100, 900);
    const clicked = { x: 50, y: 1400 };
    const at = barPlace(margin, bar, view, clicked);
    expect(at).toMatchObject({ top: 1400 - GAP.of - 50, side: null });
    // Never over the pointer, also near the top.
    expect(barPlace(margin, bar, view, { x: 50, y: 1020 }).top).toBe(1020 + GAP.of);
    expect(barPlace(margin, bar, view).top).toBe(1000 + GAP.view);
    // Scrolled on from there, at the top of what is seen.
    expect(barPlace(margin, bar, view, { x: 50, y: 950 }).top).toBe(1000 + GAP.view);
  });

  it('out of the view with what it is of', () => {
    expect(barPlace(of(300, 700, 100, 14), bar, view).top).toBe(700 - GAP.of - 50);
  });

  it('at the left of a view narrower than itself', () => {
    const narrow = { ...view, width: 150 };
    expect(barPlace(of(20, 1300, 50, 14), bar, narrow).left).toBe(GAP.view);
  });
});
