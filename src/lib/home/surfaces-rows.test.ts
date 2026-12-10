import { describe, expect, it } from 'vitest';
import { SURFACES_KEY, surfaceKey, surfacesKeyRows, surfacesThing } from './surfaces-rows';
import { SNIPPETS_KEY, snippetsThing } from './snippets-rows';

describe('the rows of the surfaces in the list at the left', () => {
  it('names the row of the surfaces and each surface by keys no other row has', () => {
    expect(surfacesThing(SURFACES_KEY)).toEqual({ kind: 'surfaces' });
    expect(surfacesThing(surfaceKey('abc'))).toEqual({ kind: 'surface', id: 'abc' });
    // The rows of the folders, the projects, their elements and the favourites are none of these.
    for (const key of ['f:abc', 'p:abc', 'e:abc/def', 'v:abc', 'h:favourites', SNIPPETS_KEY])
      expect(surfacesThing(key), key).toBeNull();
    // Nor is a row of these one of Snippets.
    expect(snippetsThing(SURFACES_KEY)).toBeNull();
    expect(snippetsThing(surfaceKey('abc'))).toBeNull();
  });

  it('gives the keys the row, which folds, and under it each surface, which is renamed and deleted', () => {
    const rows = surfacesKeyRows(['a', 'b'], true);
    expect(rows.map((r) => r.key)).toEqual([SURFACES_KEY, surfaceKey('a'), surfaceKey('b')]);
    expect(rows[0]).toMatchObject({ parent: null, holds: true, unfolded: true, changeable: false });
    for (const row of rows.slice(1))
      expect(row).toMatchObject({
        parent: SURFACES_KEY,
        holds: false,
        changeable: true,
        own: false,
      });
  });

  it('gives the keys the row alone where it is folded', () => {
    const rows = surfacesKeyRows(['a', 'b'], false);
    expect(rows.map((r) => r.key)).toEqual([SURFACES_KEY]);
    expect(rows[0].unfolded).toBe(false);
  });
});
