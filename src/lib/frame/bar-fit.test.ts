import { describe, expect, it } from 'vitest';
import { DEEPEST, folds, refit } from './bar-fit';

/**
 * A bar whose levels need these widths, fitted into a room as the page
 * would: measured at each level it comes to, until it rests.
 */
function settle(widths: number[], room: number, level = 0, needs: number[] = []) {
  const seen: number[] = [];
  for (let step = 0; step < 50; step++) {
    const next = refit(level, widths[level], room, needs);
    seen.push(next);
    if (next === level) return { level, needs, seen };
    level = next;
  }
  throw new Error(`no rest: ${seen.join(' ')}`);
}

const WIDTHS = [900, 860, 820, 790, 740, 600, 570, 530, 490, 400, 330];

describe('the bar of a side, folded into More', () => {
  it('stands whole where there is room', () => {
    expect(settle(WIDTHS, 1000).level).toBe(0);
  });

  it('folds one group at a time until the bar fits', () => {
    expect(settle(WIDTHS, 830).level).toBe(2);
    expect(settle(WIDTHS, 700).level).toBe(5);
  });

  it('goes as deep as it can, and stays there, where nothing fits', () => {
    expect(settle(WIDTHS, 300).level).toBe(DEEPEST);
  });

  it('comes back as the room grows, not before the level below fits', () => {
    const narrow = settle(WIDTHS, 700);
    expect(narrow.level).toBe(5);
    // A little wider: not yet wide enough for level 4, which needed 740.
    const wider = settle(WIDTHS, 730, narrow.level, narrow.needs);
    expect(wider.level).toBe(5);
    expect(wider.seen).toEqual([5]);
    const wide = settle(WIDTHS, 950, wider.level, wider.needs);
    expect(wide.level).toBe(0);
  });

  it('tries a level it has not measured once, and does not go back and forth', () => {
    // Folded from the start, as a window opens narrow: the levels below are not known.
    const { level, seen } = settle(WIDTHS, 700, DEEPEST);
    expect(level).toBe(5);
    expect(seen).toEqual([9, 8, 7, 6, 5, 4, 5, 5]);
  });

  it('says what each level folds', () => {
    expect(folds(0)).toEqual({
      breaks: false,
      spelling: false,
      find: false,
      undo: false,
      narrow: false,
      outline: false,
      light: false,
      insert: false,
      marks: false,
      kinds: false,
    });
    expect(folds(3)).toMatchObject({ breaks: true, spelling: true, find: true, undo: false });
    expect(folds(8)).toMatchObject({ light: true, insert: true, marks: false, kinds: false });
    expect(Object.values(folds(DEEPEST)).every(Boolean)).toBe(true);
  });
});
