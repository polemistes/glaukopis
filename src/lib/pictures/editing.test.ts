import { describe, expect, it } from 'vitest';
import {
  ANGLE_MOST,
  clampedAngle,
  clampedCrop,
  cssFilter,
  cssTransform,
  cutSize,
  flipped,
  isNothing,
  nothing,
  shownSize,
  turned,
  CUTS,
  clampedLine,
  cutName,
  degreesOf,
  firstSplit,
  splitFlipped,
  splitFollowing,
} from './editing';

describe('an image edited', () => {
  it('changes nothing at first', () => {
    expect(isNothing(nothing())).toBe(true);
    expect(cssTransform(nothing())).toBe('');
    expect(cssFilter(nothing())).toBe('');
    expect(isNothing({ ...nothing(), crop: { x: 0, y: 0, width: 1, height: 1 } })).toBe(true);
  });

  it('is turned by quarters, its size swapped for odd turns', () => {
    const once = turned(nothing(), 1);
    expect(once.turns).toBe(1);
    expect(shownSize(once, 4, 3)).toEqual([3, 4]);
    expect(shownSize(turned(once, 1), 4, 3)).toEqual([4, 3]);
    expect(turned(nothing(), -1).turns).toBe(3);
    expect(isNothing(turned(once, -1))).toBe(true);
  });

  it('writes the turn before the flip, which the browser applies from the right', () => {
    const edit = flipped(turned(nothing(), 1), 'x');
    expect(cssTransform(edit)).toBe('scale(-1, 1) rotate(90deg)');
    expect(cssFilter({ ...nothing(), brightness: 150, saturation: 0 })).toBe(
      'brightness(1.5) contrast(1) saturate(0)',
    );
  });

  it('turns and flips the crop with the image, so that it covers the same part', () => {
    const left = { ...nothing(), crop: { x: 0, y: 0, width: 0.5, height: 1 } };
    // The left half, turned right, is the top half.
    expect(turned(left, 1).crop).toEqual({ x: 0, y: 0, width: 1, height: 0.5 });
    expect(turned(turned(left, 1), -1).crop).toEqual(left.crop);
    expect(flipped(left, 'x').crop).toEqual({ x: 0.5, y: 0, width: 0.5, height: 1 });
  });

  it('keeps a crop within the frame', () => {
    expect(clampedCrop({ x: 0.8, y: -0.1, width: 0.5, height: 2 })).toEqual({
      x: 0.5,
      y: 0,
      width: 0.5,
      height: 1,
    });
    expect(clampedCrop({ x: 0, y: 0, width: 0, height: 0 }).width).toBeGreaterThan(0);
  });

  it('says the pixels a crop cuts to, as the core rounds them', () => {
    const left = { ...nothing(), crop: { x: 0, y: 0, width: 0.5, height: 1 } };
    expect(cutSize(left, 4, 3)).toEqual([2, 3]);
    expect(cutSize(nothing(), 4, 3)).toEqual([4, 3]);
    expect(cutSize({ ...left, turns: 1 }, 4, 3)).toEqual([2, 4]);
    expect(
      cutSize({ ...nothing(), crop: { x: 0, y: 0, width: 0.0001, height: 0.0001 } }, 4, 3),
    ).toEqual([1, 1]);
  });
});

describe('an image split in two', () => {
  it('has the line in the middle, the left page first and nothing cut away, before the fold is found', () => {
    expect(firstSplit()).toEqual({ at: 0.5, leftFirst: true, cut: 0 });
  });

  it('keeps the line within the frame, a page being no less than two per cent of it', () => {
    expect(clampedLine(-1)).toBe(0.02);
    expect(clampedLine(2)).toBe(0.98);
    expect(clampedLine(0.37)).toBe(0.37);
    expect(clampedLine(NaN)).toBe(0.5);
  });

  it('names what is cut away by the nearest of none, a little and more', () => {
    expect(Object.values(CUTS)).toEqual([0, 0.01, 0.02]);
    expect(cutName(0)).toBe('none');
    expect(cutName(0.004)).toBe('none');
    expect(cutName(0.01)).toBe('little');
    expect(cutName(0.02)).toBe('more');
    expect(cutName(0.5)).toBe('more');
    expect(cutName(NaN)).toBe('none');
  });

  it('is mirrored where the image is flipped sideways, and kept within the frame', () => {
    expect(splitFlipped({ at: 0.46, leftFirst: true, cut: 0.01 })).toEqual({
      at: 0.54,
      leftFirst: true,
      cut: 0.01,
    });
    expect(splitFlipped({ at: 0.99, leftFirst: false, cut: 0 }).at).toBe(0.02);
  });

  it('goes with the frame as the edit changes: looked for again where it is turned, mirrored where it is flipped sideways', () => {
    const line = { at: 0.4, leftFirst: true, cut: 0 };
    const turnedRight = turned(nothing(), 1);
    expect(splitFollowing(nothing(), turnedRight, line)).toEqual({ split: line, find: true });
    expect(splitFollowing(nothing(), flipped(nothing(), 'x'), line)).toEqual({
      split: { ...line, at: 0.6 },
      find: false,
    });
    // Flipped upside down, a vertical line stays where it is; so do the colours.
    expect(splitFollowing(nothing(), flipped(nothing(), 'y'), line)).toEqual({
      split: line,
      find: false,
    });
    expect(splitFollowing(nothing(), { ...nothing(), brightness: 130 }, line)).toEqual({
      split: line,
      find: false,
    });
  });
});

describe('an image straightened', () => {
  it('is no change with no angle, and a change with one, which the browser applies after the turn and the flip', () => {
    expect(nothing().angle).toBe(0);
    expect(isNothing({ ...nothing(), angle: 1 })).toBe(false);
    expect(cssTransform({ ...nothing(), angle: -14 })).toBe('rotate(-1.4deg)');
    // Written first, since the browser applies from the right: the turn, then the flip, then the slight turn.
    const edit = { ...flipped(turned(nothing(), 1), 'x'), angle: 25 };
    expect(cssTransform({ ...edit, angle: 25 })).toBe('rotate(2.5deg) scale(-1, 1) rotate(90deg)');
  });

  it('keeps to whole tenths within ten degrees', () => {
    expect(ANGLE_MOST).toBe(100);
    expect(clampedAngle(-250)).toBe(-100);
    expect(clampedAngle(250)).toBe(100);
    expect(clampedAngle(13.6)).toBe(14);
    expect(clampedAngle(NaN)).toBe(0);
  });

  it('is shown in degrees with one decimal, as the language writes numbers', () => {
    expect(degreesOf(-14, 'en')).toBe('-1.4');
    expect(degreesOf(0, 'en')).toBe('0.0');
    expect(degreesOf(100, 'en')).toBe('10.0');
    expect(degreesOf(-0.2, 'en')).toBe('0.0');
    expect(degreesOf(25, 'nb')).toBe('2,5');
  });

  it('stays through a turn, which it commutes with, and goes the other way through a flip, which a mirror turns about', () => {
    const slight = { ...nothing(), angle: 30 };
    expect(turned(slight, 1).angle).toBe(30);
    expect(turned(slight, -1).angle).toBe(30);
    expect(flipped(slight, 'x').angle).toBe(-30);
    expect(flipped(slight, 'y').angle).toBe(-30);
    expect(flipped(flipped(slight, 'x'), 'x')).toEqual(slight);
    expect(flipped(nothing(), 'x').angle).toBe(0);
    expect(Object.is(flipped(nothing(), 'x').angle, 0)).toBe(true);
  });

  it('asks for the fold again once it rests where it changes the frame the line stands in, and not where it is only mirrored', () => {
    const line = { at: 0.4, leftFirst: true, cut: 0 };
    const straightened = { ...nothing(), angle: -14 };
    expect(splitFollowing(nothing(), straightened, line)).toEqual({
      split: line,
      find: true,
      later: true,
    });
    // Flipped sideways or upside down, a straightened image is the same image, mirrored.
    const slight = { ...nothing(), angle: 30 };
    expect(splitFollowing(slight, flipped(slight, 'y'), line)).toEqual({
      split: line,
      find: false,
    });
    expect(splitFollowing(slight, flipped(slight, 'x'), line)).toEqual({
      split: { ...line, at: 0.6 },
      find: false,
    });
  });
});
