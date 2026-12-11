import { describe, expect, it } from 'vitest';
import type { Folder, ProjectInfo } from '$lib/api/projects';
import { buildTree } from '$lib/project/model/tree';
import { rows as makeRows } from './folders';
import {
  ELEMENT_ROW,
  projectOfElement,
  ROW,
  standing,
  type Stands,
  type TreeUnder,
} from './list-rows';

const project = (id: string, folder?: string): ProjectInfo =>
  ({ id, name: id, modified: '', folder }) as ProjectInfo;
const folder = (id: string, parent?: string): Folder =>
  ({ id, name: id, parent, order: id }) as Folder;

const folders = [folder('a'), folder('b', 'a')];
const projects = [project('one', 'a'), project('two', 'b'), project('three')];

function stands(over: Partial<Stands> = {}): Stands {
  return {
    folderOver: (id) => folders.find((f) => f.id === id)?.parent ?? null,
    folderOf: (p) => p.folder ?? null,
    folderChangeable: () => true,
    unfolded: () => false,
    treeOf: () => null,
    choosing: false,
    ...over,
  };
}

/** A tree of a chapter with two sections, and a chapter with none. */
const tree = buildTree([
  { id: 'c1', parent: 'project', order: 'a' },
  { id: 's1', parent: 'c1', order: 'a' },
  { id: 's2', parent: 'c1', order: 'b' },
  { id: 'c2', parent: 'project', order: 'b' },
]);

describe('the rows of the list as they stand', () => {
  const rows = makeRows(folders, projects, { collapsed: new Set(), favourites: ['three'] });

  it('are those the list draws, in their order, each under what holds it', () => {
    const { rows: keys } = standing(rows, stands());
    expect(keys.map((r) => [r.key, r.parent])).toEqual([
      ['h:favourites', null],
      ['v:three', 'h:favourites'],
      ['f:a', null],
      ['f:b', 'f:a'],
      ['p:two', 'f:b'],
      ['p:one', 'f:a'],
      ['p:three', null],
    ]);
    const by = new Map(keys.map((r) => [r.key, r]));
    expect(by.get('h:favourites')).toMatchObject({
      kind: 'folder',
      holds: true,
      changeable: false,
    });
    expect(by.get('v:three')).toMatchObject({ kind: 'project', holds: false, changeable: false });
    expect(by.get('f:a')).toMatchObject({
      kind: 'folder',
      holds: true,
      unfolded: true,
      changeable: true,
    });
    expect(by.get('p:one')).toMatchObject({
      kind: 'project',
      holds: true,
      unfolded: false,
      changeable: true,
    });
  });

  it('says where each row begins, and where the list ends', () => {
    const { tops, at } = standing(rows, stands());
    expect(tops).toEqual([0, 1, 2, 3, 4, 5, 6, 7].map((n) => n * ROW));
    expect(at.get('p:two')).toBe(4);
  });

  it('has nothing to change where the list chooses', () => {
    const { rows: keys } = standing(rows, stands({ choosing: true }));
    expect(keys.find((r) => r.key === 'p:one')?.changeable).toBe(false);
  });

  it('has a folder that is always there, which is not changed', () => {
    const { rows: keys } = standing(rows, stands({ folderChangeable: (id) => id !== 'a' }));
    expect(keys.find((r) => r.key === 'f:a')?.changeable).toBe(false);
    expect(keys.find((r) => r.key === 'f:b')?.changeable).toBe(true);
  });

  it('has the elements of an unfolded project under its row, those under an unfolded element too', () => {
    const under: TreeUnder = { tree, live: true, unfolded: (id) => id === 'c1' };
    const found = standing(
      rows,
      stands({ unfolded: (id) => id === 'one', treeOf: (id) => (id === 'one' ? under : null) }),
    );
    const from = found.rows.findIndex((r) => r.key === 'p:one');
    expect(found.rows[from].unfolded).toBe(true);
    expect(
      found.rows
        .slice(from + 1, from + 5)
        .map((r) => [r.key, r.parent, r.holds, r.unfolded, r.own]),
    ).toEqual([
      ['e:one/c1', 'p:one', true, true, true],
      ['e:one/s1', 'e:one/c1', false, false, true],
      ['e:one/s2', 'e:one/c1', false, false, true],
      ['e:one/c2', 'p:one', false, false, true],
    ]);
    // Its row is as high as itself and the four under it, and they are found at its place.
    const place = found.at.get('p:one')!;
    expect(found.tops[place + 1] - found.tops[place]).toBe(ROW + 4 * ELEMENT_ROW);
    expect(found.at.get('e:one/s2')).toBe(place);
    expect(found.tops[found.tops.length - 1]).toBe(7 * ROW + 4 * ELEMENT_ROW);
  });

  it('keeps the room of one line under a project whose tree is being read, or is empty', () => {
    const reading = standing(rows, stands({ unfolded: (id) => id === 'two' }));
    const place = reading.at.get('p:two')!;
    expect(reading.tops[place + 1] - reading.tops[place]).toBe(ROW + ELEMENT_ROW);
    const empty: TreeUnder = { tree: buildTree([]), live: false, unfolded: () => false };
    const none = standing(rows, stands({ unfolded: (id) => id === 'two', treeOf: () => empty }));
    expect(none.tops[place + 1] - none.tops[place]).toBe(ROW + ELEMENT_ROW);
    expect(none.rows.some((r) => r.kind === 'element')).toBe(false);
  });

  it('knows the project of the row of an element', () => {
    expect(projectOfElement('e:one/c1')).toBe('one');
    expect(projectOfElement('p:one')).toBeNull();
  });
});
