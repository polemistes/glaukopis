import { describe, expect, it } from 'vitest';
import type { Levels } from '$lib/document/levels';
import { becomes, madeOf, NO_LEVEL } from './levels';

const one = (id: string) => ({ id, called: id });
/** A book: Part, Chapter and Section, with an appendix like a chapter, and a cover like nothing. */
const book: Levels = {
  levels: ['part', 'chapter', 'section'].map(one),
  others: ['appendix', 'cover'].map(one),
  called: (id) => id,
  has: (id) => ['part', 'chapter', 'section', 'appendix', 'cover'].includes(id),
  like: (id) => (id === 'appendix' ? 'chapter' : undefined),
};
const ids = (depths: number, said: [number, string][] = []) =>
  becomes(book, depths, new Map(said)).map(({ as }) => as);

describe('what the headings of a file become', () => {
  it('is the level that the type has so deep, the last where they are deeper', () => {
    expect(ids(2)).toEqual(['part', 'chapter']);
    expect(ids(4)).toEqual(['part', 'chapter', 'section', 'section']);
    expect(ids(0)).toEqual([]);
  });

  it('goes on from what the writer chose for those over them', () => {
    expect(ids(3, [[1, 'chapter']])).toEqual(['chapter', 'section', 'section']);
    expect(ids(2, [[1, 'appendix']])).toEqual(['appendix', 'section']);
    expect(ids(2, [[1, 'cover']])).toEqual(['cover', 'chapter']);
    expect(ids(3, [[2, NO_LEVEL]])).toEqual(['part', NO_LEVEL, 'chapter']);
    // What another type had is nothing in this one.
    expect(ids(2, [[1, 'act']])).toEqual(['part', 'chapter']);
  });

  it('is said of the elements only where it is not what their place gives them', () => {
    const all = becomes(
      book,
      3,
      new Map([
        [1, 'chapter'],
        [2, 'section'],
        [3, NO_LEVEL],
      ]),
    );
    expect(madeOf(all)).toEqual([{ as: 'chapter' }, { as: null }, 'none']);
  });

  it('is nothing in a type without levels', () => {
    expect(becomes({ ...book, levels: [] }, 3, new Map())).toEqual([]);
  });
});
