import { describe, expect, it } from 'vitest';
import { isMarked, lyingOf, pointOf, rectBetween, shownOf, sizeOf } from './marking';

const over = { width: 1920, height: 1080, fitted: false, chosen: false, frame: false };

describe('the picture in a window that marks', () => {
  it('lies one pixel to one of the screen over a monitor, from its corner', () => {
    expect(lyingOf(over, { width: 1920, height: 1080 }, 1)).toEqual({
      left: 0,
      top: 0,
      width: 1920,
      height: 1080,
      scale: 1,
    });
    // On a monitor of scale 2 the page has half as many pixels.
    expect(lyingOf(over, { width: 960, height: 540 }, 2).scale).toBe(0.5);
  });

  it('is fitted in the middle where it is shown whole, and never made larger', () => {
    const whole = { width: 3200, height: 1080, fitted: true, chosen: false, frame: false };
    const lying = lyingOf(whole, { width: 1600, height: 900 }, 1);
    expect(lying.scale).toBe(0.5);
    expect([lying.left, lying.top, lying.width, lying.height]).toEqual([0, 180, 1600, 540]);
    const small = { width: 200, height: 100, fitted: true, chosen: true, frame: false };
    expect(lyingOf(small, { width: 1600, height: 900 }, 1)).toMatchObject({
      left: 700,
      top: 400,
      scale: 1,
    });
  });
});

describe('the rectangle marked', () => {
  it('is in the pictures own pixels, whichever way it was dragged', () => {
    const lying = lyingOf(over, { width: 1920, height: 1080 }, 1);
    const a = pointOf(lying, over, 300, 220);
    const b = pointOf(lying, over, 100, 120);
    expect(rectBetween(a, b)).toEqual({ x: 100, y: 120, width: 200, height: 100 });
  });

  it('is kept within the picture', () => {
    const whole = { width: 3200, height: 1080, fitted: true, chosen: false, frame: false };
    const lying = lyingOf(whole, { width: 1600, height: 900 }, 1);
    const rect = rectBetween(pointOf(lying, whole, -50, 100), pointOf(lying, whole, 100, 2000));
    expect(rect).toEqual({ x: 0, y: 0, width: 200, height: 1080 });
    expect(shownOf(lying, rect)).toEqual({ left: 0, top: 180, width: 100, height: 540 });
  });

  it('is nothing where the press was not dragged, and its size is said in pixels', () => {
    expect(isMarked({ x: 4, y: 4, width: 0, height: 9 })).toBe(false);
    expect(isMarked({ x: 4, y: 4, width: 1, height: 1 })).toBe(true);
    expect(sizeOf({ x: 0, y: 0, width: 640, height: 480 })).toBe('640 × 480');
  });
});
