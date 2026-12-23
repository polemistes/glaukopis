import { describe, expect, it } from 'vitest';
import { INBOX } from '$lib/api/projects';
import type { Folder, ProjectInfo } from '$lib/api/projects';
import { rowKey, rows } from './folders';
import {
  ancestors,
  descendants,
  folderTree,
  foldersOpenTo,
  pathOf,
  topmost,
} from '$lib/ui/folders';

const folder = (id: string, name: string, parent?: string): Folder => ({
  id,
  name,
  parent,
  order: id,
});

const project = (id: string, name: string, folder?: string): ProjectInfo => ({
  id,
  name,
  folder,
  description: '',
  created: '2026-01-01T00:00:00Z',
  modified: '2026-01-01T00:00:00Z',
  maps: [],
  words: 0,
  references: 0,
});

const folders = [folder('g', 'Greek'), folder('e', 'Epic', 'g'), folder('l', 'Latin')];
const projects = [
  project('odyssey', 'Odyssey', 'e'),
  project('iliad', 'Iliad', 'e'),
  project('aeneid', 'Aeneid', 'l'),
  project('notes', 'Notes'),
  project('lost', 'Lost', 'gone'),
];

const shape = (list: ReturnType<typeof rows>) =>
  list.map(
    (r) =>
      `${'  '.repeat(r.depth)}${r.kind === 'favourites' ? `Favourites/${r.count}` : r.kind === 'folder' ? `${r.folder.name}/${r.projects}` : r.project.name}`,
  );

describe('the rows of the list of projects', () => {
  it('put folders first, then projects, by name, and count the projects within', () => {
    expect(shape(rows(folders, projects, { collapsed: new Set() }))).toEqual([
      'Greek/2',
      '  Epic/2',
      '    Iliad',
      '    Odyssey',
      'Latin/1',
      '  Aeneid',
      'Lost',
      'Notes',
    ]);
  });

  it('sort the projects of each folder by name either way, or by when each was last changed, the folders first by name', () => {
    const changed = (p: ProjectInfo, modified: string) => ({ ...p, modified });
    const some = [
      changed(project('odyssey', 'Odyssey', 'e'), '2026-03-01T00:00:00Z'),
      changed(project('iliad', 'Iliad', 'e'), '2026-02-01T00:00:00Z'),
      changed(project('notes', 'Notes'), '2026-01-01T00:00:00Z'),
      changed(project('alpha', 'Alpha'), '2026-04-01T00:00:00Z'),
      changed(project('beta', 'Beta'), '2026-01-01T00:00:00Z'),
    ];
    const sorted = (sort: { by: 'name' | 'changed'; descending: boolean }) =>
      shape(rows(folders, some, { collapsed: new Set(), sort }));
    expect(sorted({ by: 'name', descending: true })).toEqual([
      'Greek/2',
      '  Epic/2',
      '    Odyssey',
      '    Iliad',
      'Latin/0',
      'Notes',
      'Beta',
      'Alpha',
    ]);
    expect(sorted({ by: 'changed', descending: true })).toEqual([
      'Greek/2',
      '  Epic/2',
      '    Odyssey',
      '    Iliad',
      'Latin/0',
      'Alpha',
      'Beta',
      'Notes',
    ]);
    expect(sorted({ by: 'changed', descending: false })).toEqual([
      'Greek/2',
      '  Epic/2',
      '    Iliad',
      '    Odyssey',
      'Latin/0',
      'Beta',
      'Notes',
      'Alpha',
    ]);
  });

  it('leave out what lies under a closed folder', () => {
    const list = rows(folders, projects, { collapsed: new Set(['g']) });
    expect(shape(list)).toEqual(['Greek/2', 'Latin/1', '  Aeneid', 'Lost', 'Notes']);
    const greek = list[0];
    expect(greek.kind === 'folder' && greek.open).toBe(false);
    expect(greek.kind === 'folder' && greek.holds).toBe(true);
  });

  it('with a filter show the projects whose name holds it, in their folders, open', () => {
    expect(
      shape(rows(folders, projects, { collapsed: new Set(['g', 'e']), filter: 'ia' })),
    ).toEqual(['Greek/1', '  Epic/1', '    Iliad']);
    expect(shape(rows(folders, projects, { collapsed: new Set(), filter: 'xyz' }))).toEqual([]);
  });

  it('put the favourites first under their heading, in the order they were made favourites', () => {
    const favourites = ['notes', 'gone', 'iliad'];
    const list = rows(folders, projects, { collapsed: new Set(['g', 'l']), favourites });
    expect(shape(list)).toEqual([
      'Favourites/2',
      '  Notes',
      '  Iliad',
      'Greek/2',
      'Latin/1',
      'Lost',
      'Notes',
    ]);
    // A favourite's row is its own, beside the project's row in the tree.
    expect(list.map(rowKey)).toEqual([
      'h:favourites',
      'v:notes',
      'v:iliad',
      'f:g',
      'f:l',
      'p:lost',
      'p:notes',
    ]);
  });

  it('fold the favourites to their heading, and leave the heading out where none is shown', () => {
    const favourites = ['iliad'];
    expect(
      shape(rows(folders, projects, { collapsed: new Set(['g', 'l', 'favourites']), favourites })),
    ).toEqual(['Favourites/1', 'Greek/2', 'Latin/1', 'Lost', 'Notes']);
    expect(
      shape(rows(folders, projects, { collapsed: new Set(['g', 'l']), favourites: ['gone'] })),
    ).toEqual(['Greek/2', 'Latin/1', 'Lost', 'Notes']);
    expect(
      shape(rows(folders, projects, { collapsed: new Set(['g', 'l']), favourites: [] }))[0],
    ).toBe('Greek/2');
  });

  it('with a filter show the favourites that match, open', () => {
    const favourites = ['iliad', 'notes'];
    expect(
      shape(
        rows(folders, projects, { collapsed: new Set(['favourites']), favourites, filter: 'ia' }),
      ),
    ).toEqual(['Favourites/1', '  Iliad', 'Greek/1', '  Epic/1', '    Iliad']);
    expect(
      shape(rows(folders, projects, { collapsed: new Set(), favourites, filter: 'aen' })),
    ).toEqual(['Latin/1', '  Aeneid']);
  });

  it('treat a project in a folder that is gone as in none', () => {
    const list = rows(folders, projects, { collapsed: new Set() });
    const lost = list.find((r) => r.kind === 'project' && r.project.id === 'lost');
    expect(lost?.depth).toBe(0);
  });
});

describe('folders as a tree', () => {
  it('move a folder with what is in it, not what is in it out of it', () => {
    // Greek, its Epic and the Odyssey in that, chosen together: Greek alone moves, and takes the rest along.
    expect(
      topmost(folders, projects, { folders: ['g', 'e'], projects: ['odyssey', 'aeneid', 'notes'] }),
    ).toEqual({ folders: ['g'], projects: ['aeneid', 'notes'] });
    expect(topmost(folders, projects, { folders: ['e'], projects: ['odyssey', 'lost'] })).toEqual({
      folders: ['e'],
      projects: ['lost'],
    });
    expect(topmost(folders, projects, { folders: ['l'], projects: ['odyssey'] })).toEqual({
      folders: ['l'],
      projects: ['odyssey'],
    });
    // A loop of parents among broken folders ends.
    const looped = [folder('a', 'A', 'b'), folder('b', 'B', 'a')];
    expect(topmost(looped, [], { folders: ['a'], projects: [] })).toEqual({
      folders: ['a'],
      projects: [],
    });
  });

  it('know what lies under a folder', () => {
    expect([...descendants(folders, 'g')].sort()).toEqual(['e', 'g']);
    expect([...descendants(folders, 'l')]).toEqual(['l']);
  });

  it('say which folders another may be moved into', () => {
    expect(foldersOpenTo(folders, 'g').map((f) => f.id)).toEqual(['l']);
    expect(foldersOpenTo(folders, 'e').map((f) => f.id)).toEqual(['g', 'l']);
  });

  it('know the folders a folder lies in, the innermost first', () => {
    expect(ancestors(folders, 'e')).toEqual(['e', 'g']);
    expect(ancestors(folders, 'l')).toEqual(['l']);
    expect(ancestors(folders, null)).toEqual([]);
    expect(ancestors(folders, 'gone')).toEqual([]);
    // A folder that lies in itself, as a file mended by hand may say, does not go on for ever.
    expect(ancestors([folder('x', 'X', 'y'), folder('y', 'Y', 'x')], 'x')).toEqual(['x', 'y']);
  });

  it('name a folder with the folders it lies in', () => {
    expect(pathOf(folders, 'e')).toBe('Greek / Epic');
    expect(pathOf(folders, 'l')).toBe('Latin');
  });

  it('list the folders each before what lies in it, with their depth', () => {
    expect(folderTree(folders).map((x) => `${x.depth}:${x.folder.name}`)).toEqual([
      '0:Greek',
      '1:Epic',
      '0:Latin',
    ]);
  });
});

describe('the Inbox in the list', () => {
  const folder = (id: string, name: string, parent?: string): Folder => ({
    id,
    name,
    parent,
    order: id,
  });
  const project = (id: string, name: string, f?: string) =>
    ({ id, name, folder: f, modified: '' }) as unknown as ProjectInfo;

  it('stands first with what is in it, before the favourites and the other folders', () => {
    const folders = [
      folder('a', 'Aeschylus'),
      folder(INBOX, 'Inbox'),
      folder('p', 'From the phone', INBOX),
    ];
    const list = [
      project('1', 'A page', INBOX),
      project('2', 'Agamemnon', 'a'),
      project('3', 'Zeta'),
    ];
    const shown = rows(folders, list, { collapsed: new Set(), favourites: ['3'] }).map((r) =>
      r.kind === 'folder'
        ? `f:${r.folder.name}`
        : r.kind === 'project'
          ? `p:${r.project.name}`
          : 'favourites',
    );
    expect(shown).toEqual([
      'f:Inbox',
      'f:From the phone',
      'p:A page',
      'favourites',
      'p:Zeta',
      'f:Aeschylus',
      'p:Agamemnon',
      'p:Zeta',
    ]);
  });

  it('is there with nothing in it', () => {
    const shown = rows([folder(INBOX, 'Inbox')], [], { collapsed: new Set() });
    expect(shown).toMatchObject([{ kind: 'folder', holds: false }]);
  });
});
