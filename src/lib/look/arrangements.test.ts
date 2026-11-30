import { describe, expect, it } from 'vitest';
import { arrangements as fromCore } from '$lib/api/contract.generated';
import {
  GIVEN,
  choose,
  frameAt,
  given,
  givenOf,
  hasHeading,
  isOrdinary,
  join,
  leaves,
  setFrame,
  setGap,
  setShares,
  setTooMuch,
  split,
  tooMuchOf,
} from './arrangements';

describe('the arrangements of a page', () => {
  it('that come with the program are the core’s', () => {
    expect(GIVEN.map(given)).toEqual(fromCore);
  });

  it('are read across and down, columns as one frame', () => {
    expect(leaves(given('heading-over-six').frame).map((f) => f.holds)).toEqual([
      'heading',
      ...Array(6).fill('next'),
    ]);
    expect(leaves(given('two-columns').frame)).toHaveLength(2);
    expect(hasHeading(given('whole-page'))).toBe(false);
    expect(hasHeading(given('heading-over-one'))).toBe(true);
    expect(hasHeading(null)).toBe(true);
    expect(isOrdinary(null) && isOrdinary(given('text'))).toBe(true);
    expect(givenOf(given('heading-over-two'))).toBe('heading-over-two');
    expect(givenOf(null)).toBe('text');
  });

  it('are made one’s own by splitting, joining, moving a divide and saying what a frame holds', () => {
    let a = given('heading-over-one');
    // The frame under the heading split across: two frames side by side.
    a = split(a, [1], 'across');
    expect(a.id).toBe('');
    expect(leaves(a.frame)).toHaveLength(3);
    expect(frameAt(a.frame, [1])?.split).toBe('across');
    a = setShares(a, [1], [2, 1]);
    expect(frameAt(a.frame, [1])?.shares).toEqual([2, 1]);
    a = setFrame(a, [1, 1], { stands: 'middle' });
    expect(frameAt(a.frame, [1, 1])).toMatchObject({ stands: 'middle' });
    expect(givenOf(a)).toBeNull();
    // More than fits is said of every frame that holds what the element holds.
    const cut = setTooMuch(given('heading-over-two'), 'not-shown');
    expect(leaves(cut.frame).map((f) => f.tooMuch)).toEqual(['runs-on', 'not-shown', 'not-shown']);
    expect(tooMuchOf(cut)).toBe('not-shown');
    expect(tooMuchOf(given('two-columns'))).toBe('runs-on');
    expect(
      leaves(setTooMuch(given('two-columns'), 'smaller').frame)[1].parts.map((p) => p.tooMuch),
    ).toEqual(['smaller', 'smaller']);
    // Joined again: the frame kept takes the place of the split.
    a = join(a, [1, 0]);
    expect(leaves(a.frame)).toHaveLength(2);
    expect(frameAt(a.frame, [1])?.parts).toEqual([]);
    // The whole page cannot be joined to anything.
    expect(join(a, [])).toBe(a);
  });

  it('chosen where another is in force keep what is done with more than fits', () => {
    const smaller = setTooMuch(given('heading-over-one'), 'smaller');
    const beside = choose('picture-beside-words', smaller)!;
    expect(leaves(beside.frame).map((f) => f.tooMuch)).toEqual(['runs-on', 'smaller', 'smaller']);
    expect(givenOf(beside)).toBe('picture-beside-words');
    expect(givenOf({ ...smaller, id: 'heading-over-one' })).toBe('heading-over-one');
    expect(choose('text', smaller)).toBeNull();
    expect(choose('two-columns', null)).toEqual(given('two-columns'));
  });

  it('are where columns are chosen, with the gap between them', () => {
    const wide = setGap(given('three-columns'), '1cm');
    expect(wide.gap).toBe('1cm');
    expect(givenOf(wide)).toBeNull();
    expect(given('three-columns').gap).toBe('0.5cm');
  });
});
