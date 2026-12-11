import { describe, expect, it } from 'vitest';
import type { Folder, ProjectInfo } from '$lib/api/projects';
import { firstPicture, inboxTree, pathTo, picturesOf, rowsIn } from './inbox.svelte';

const folder = (id: string, name: string, parent?: string): Folder => ({
  id,
  name,
  order: 'a0',
  ...(parent ? { parent } : {}),
});
const document = (id: string, created: string, more: Partial<ProjectInfo> = {}): ProjectInfo => ({
  id,
  name: id,
  description: '',
  created,
  modified: created,
  maps: [],
  words: 0,
  references: 0,
  folder: 'inbox',
  ...more,
});

const folders = [
  folder('inbox', 'Inbox'),
  folder('recipes', 'Recipes', 'inbox'),
  folder('letters', 'letters', 'inbox'),
  folder('old', 'Old', 'letters'),
  folder('work', 'Work'),
];

describe('a folder of the Inbox on the phone', () => {
  it('shows its folders first, by name, then its documents, the newest first', () => {
    const list = [
      document('older', '2026-12-10T10:00:00Z'),
      document('newest', '2026-12-11T14:22:00Z'),
      document('newer', '2026-12-11T14:05:00Z'),
      document('elsewhere', '2026-12-11T15:00:00Z', { folder: 'work' }),
      document('in letters', '2026-12-11T15:00:00Z', { folder: 'letters' }),
    ];
    expect(
      rowsIn(folders, list, 'inbox').map((r) =>
        r.kind === 'folder' ? `folder ${r.folder.name}` : r.document.id,
      ),
    ).toEqual(['folder letters', 'folder Recipes', 'newest', 'newer', 'older']);
    expect(rowsIn(folders, list, 'letters').map((r) => r.kind)).toEqual(['folder', 'document']);
  });

  it('tells two made at the same time by when they were changed', () => {
    const list = [
      document('a', '2026-12-11T14:00:00Z', { modified: '2026-12-11T14:01:00Z' }),
      document('b', '2026-12-11T14:00:00Z', { modified: '2026-12-11T14:09:00Z' }),
    ];
    const documents = rowsIn(folders, list, 'inbox').flatMap((r) =>
      r.kind === 'document' ? [r.document.id] : [],
    );
    expect(documents).toEqual(['b', 'a']);
  });

  it('has a path from the Inbox, the Inbox alone at the Inbox or where the folder is not in it', () => {
    expect(pathTo(folders, 'old').map((f) => f.id)).toEqual(['inbox', 'letters', 'old']);
    expect(pathTo(folders, 'inbox').map((f) => f.id)).toEqual(['inbox']);
    expect(pathTo(folders, 'work').map((f) => f.id)).toEqual(['inbox']);
  });

  it('lists the Inbox and its folders as a tree for Move to, and nothing outside it', () => {
    expect(inboxTree(folders).map(({ folder, depth }) => `${depth} ${folder.id}`)).toEqual([
      '0 inbox',
      '1 letters',
      '2 old',
      '1 recipes',
    ]);
  });
});

describe('a document in the list', () => {
  it('is counted as one of pictures where it has pictures and no words, a picture to each part', () => {
    const parts = [1, 2, 3].map((n) => ({ id: `p${n}`, name: `p${n}`, elements: 1 }));
    // Two photographs alike are one file of the store, and two parts.
    expect(picturesOf(document('a', '', { pictures: ['h1', 'h2'], maps: parts }))).toBe(3);
    expect(picturesOf(document('a', '', { pictures: ['h1'] }))).toBe(1);
    expect(picturesOf(document('a', '', { pictures: ['h1'], words: 12 }))).toBe(0);
    expect(picturesOf(document('a', ''))).toBe(0);
  });

  it('shows its first picture small, by the name the store keeps it by', () => {
    expect(firstPicture(document('a', '', { pictures: ['abc', 'def'] }))).toEqual({
      hash: 'abc',
      extension: '',
    });
    expect(firstPicture(document('a', '', { pictures: ['abc.jpeg'] }))).toEqual({
      hash: 'abc',
      extension: 'jpeg',
    });
    expect(firstPicture(document('a', ''))).toBeNull();
  });
});
