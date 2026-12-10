import { describe, expect, it, vi } from 'vitest';
import { pressed, type ListRow, type ListSurface } from './list-keys';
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

  it('gives the keys the row alone where it is folded, and a row that holds nothing where there is no surface', () => {
    const rows = surfacesKeyRows(['a', 'b'], false);
    expect(rows.map((r) => r.key)).toEqual([SURFACES_KEY]);
    expect(rows[0]).toMatchObject({ holds: true, unfolded: false });
    expect(surfacesKeyRows([], true)).toMatchObject([{ key: SURFACES_KEY, holds: false }]);
  });

  it('is walked through by the keys of the list as its other rows are, a surface renamed and deleted by them', () => {
    // The surfaces first, and a document after them.
    const after: ListRow = {
      key: 'p:1',
      kind: 'project',
      parent: null,
      holds: true,
      unfolded: false,
      changeable: true,
      own: false,
    };
    const rows = [...surfacesKeyRows(['a', 'b'], true), after];
    const list = {
      rows,
      selected: SURFACES_KEY as string | null,
      select: vi.fn((k: string) => (list.selected = k)),
      toggle: vi.fn(),
      foldAll: vi.fn(),
      make: vi.fn(),
      shift: vi.fn(),
      deeper: vi.fn(),
      shallower: vi.fn(),
      open: vi.fn(),
      up: vi.fn(),
      rename: vi.fn(),
      remove: vi.fn(),
      menu: vi.fn(),
      bringIntoView: vi.fn(),
    };
    const press = (key: string) =>
      pressed(
        {
          key,
          code: '',
          ctrlKey: false,
          metaKey: false,
          altKey: false,
          shiftKey: false,
        } as KeyboardEvent,
        list as ListSurface,
      );
    // The row itself folds, and is neither renamed nor deleted.
    press('Tab');
    expect(list.toggle).toHaveBeenCalledWith(SURFACES_KEY);
    press('F2');
    press('Delete');
    expect(list.rename).not.toHaveBeenCalled();
    expect(list.remove).not.toHaveBeenCalled();
    // Right goes in to the first surface, down on through them to what stands after, left back to the row.
    press('ArrowRight');
    expect(list.selected).toBe(surfaceKey('a'));
    press('ArrowDown');
    expect(list.selected).toBe(surfaceKey('b'));
    press('ArrowDown');
    expect(list.selected).toBe('p:1');
    press('ArrowUp');
    press('ArrowLeft');
    expect(list.selected).toBe(SURFACES_KEY);
    // On a surface: Enter shows it, F2 and a letter rename it, Delete deletes it.
    press('ArrowDown');
    press('Enter');
    expect(list.open).toHaveBeenCalledWith(surfaceKey('a'));
    press('F2');
    expect(list.rename).toHaveBeenLastCalledWith(surfaceKey('a'));
    press('L');
    expect(list.rename).toHaveBeenLastCalledWith(surfaceKey('a'), 'L');
    press('Delete');
    expect(list.remove).toHaveBeenCalledWith(surfaceKey('a'));
  });
});
