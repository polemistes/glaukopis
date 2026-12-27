import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProjectInfo } from '$lib/api/projects';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';

const api = vi.hoisted(() => ({
  libraryKept: vi.fn(),
  projects: { list: [] as unknown[], lastOpened: null, turn: async () => () => {} },
  openProject: vi.fn(),
}));
vi.mock('$lib/api/library', async (original) => ({
  ...(await original<typeof import('$lib/api/library')>()),
  libraryKept: api.libraryKept,
}));
vi.mock('$lib/projects/projects.svelte', () => ({
  projects: api.projects,
  openProject: api.openProject,
}));

const { citing } = await import('./citing.svelte');

describe('a reference that is deleted', () => {
  /** A project on the disk, that cites a work and has a copy of it of an earlier day. */
  let stored: Uint8Array | null;
  let fails: unknown;

  beforeEach(() => {
    fails = null;
    const p = new Project(null);
    p.begin('Wrath');
    p.cite(PROJECT, ['r1']);
    const record = { id: 'r1', key: 'nagy', type: 'book', names: {}, modified: '2026-01-01' };
    const said = { authors: 'Nagy', year: '1978', title: '', container: '' };
    p.putReference({ ...record, ...said, fields: { date: '1978' } });
    stored = null;
    api.projects.list = [
      { id: 'p', cited: ['r1', 'r3'] },
      { id: 'other', cited: ['r2'] },
    ] as ProjectInfo[];
    api.openProject.mockReset().mockImplementation(async () => {
      const opened = new Project({
        append: async () => {
          if (fails) throw fails;
        },
        saveState: async (state: Uint8Array) => void (stored = state),
      });
      const { encodeStateAsUpdate } = await import('yjs');
      opened.load(encodeStateAsUpdate(p.doc), []);
      return { project: opened, info: {} };
    });
    api.libraryKept.mockImplementation(async (ids: string[]) =>
      ids.map((id) => ({
        ...record,
        id,
        modified: '2026-02-01',
        fields: { date: '1979', publisher: 'Johns Hopkins' },
        summary: { ...said, year: '1979' },
      })),
    );
  });

  it('is kept as it was last by the documents that cite it and are not open', async () => {
    await citing.keep(['r1', 'r3']);
    expect(api.openProject.mock.calls).toEqual([['p']]);
    // What it does not cite it does not keep.
    expect(api.libraryKept).toHaveBeenCalledWith(['r1']);
    const read = new Project(null);
    read.load(stored!, []);
    expect(read.refs.get('r1')?.fields).toEqual({ date: '1979', publisher: 'Johns Hopkins' });
  });
});
