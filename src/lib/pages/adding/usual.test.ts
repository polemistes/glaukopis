import { describe, expect, it } from 'vitest';
import { usualAt } from './usual';

const map = { margins: { inner: 50, outer: 50, top: 50, foot: 50 } };
const page = { width: 400, height: 600 };

describe('what comes on a page without being drawn', () => {
  it('is half as wide as there is room, with its middle at a point', () => {
    const at = { x: 200, y: 300 };
    expect(usualAt('box', map, page, at)).toEqual({ x: 125, y: 262.5, width: 150, height: 75 });
    expect(usualAt('line', map, page, at)).toMatchObject({ width: 150, height: 0 });
    expect(usualAt('box', { margins: undefined }, page, at).width).toBe(200);
  });

  it('is an image in its form, no higher than half of the room', () => {
    const form = (width: number, height: number) =>
      usualAt('picture', map, page, { x: 200, y: 300 }, { width, height });
    expect(form(300, 100)).toMatchObject({ width: 150, height: 50 });
    expect(form(100, 500)).toMatchObject({ width: 50, height: 250 });
  });

  it('is within its page, and as wide as goes in the panel that it comes in', () => {
    expect(usualAt('box', map, page, { x: 10, y: 595 })).toMatchObject({ x: 0, y: 525 });
    const folded = { ...page, width: 900, folds: [300, 600] };
    expect(usualAt('box', map, folded, { x: 450, y: 300 })).toMatchObject({ x: 400, width: 100 });
  });
});
