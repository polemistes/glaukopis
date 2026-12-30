import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { LoadedProject, ProjectInfo } from '$lib/api/projects';
import {
  projectAppend,
  projectCreate,
  projectKeepVersion,
  projectLoad,
  projectSaveState,
} from '$lib/api/projects';
import { everything } from '$lib/org/fixtures';
import { branchText, intoProject } from '$lib/org/of-project';
import { CAPTIONS } from '$lib/project/model/earlier/fixtures';
import {
  firstOf,
  oldState,
  shapedOf,
  stateOf,
  strangeState,
} from '$lib/project/model/earlier/testing';
import { EarlierForm, FORM, formOf } from '$lib/project/model/form';
import { needsMigration } from '$lib/project/model/migrate';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';

/** What each project is on disk, by its id: a project begun under its name. */
function onDisk(id: string): LoadedProject {
  const p = new Project(null);
  p.begin(id);
  return {
    info: { id, name: id } as ProjectInfo,
    state: null,
    updates: [new Uint8Array(Y.encodeStateAsUpdate(p.doc))],
  };
}

/** What stands right under the top, by its names. */
const titles = (p: Project) =>
  (p.tree().children.get(PROJECT) ?? []).map((id) => p.node(id)?.title);

vi.mock('$lib/api/projects', async (original) => ({
  ...(await original<typeof import('$lib/api/projects')>()),
  projectCreate: vi.fn(),
  projectLoad: vi.fn(async (id: string) => onDisk(id)),
  projectKept: vi.fn(async () => null),
  projectAppend: vi.fn(async () => {}),
  projectKeepVersion: vi.fn(async () => {}),
  projectSaveState: vi.fn(async (id: string) => ({ id, name: id })),
  projectList: vi.fn(async () => listed.map((id) => ({ id, name: id }))),
  foldersList: vi.fn(async () => []),
  favouritesList: vi.fn(async () => []),
  onProjectUpdate: vi.fn(async () => () => {}),
}));
/** The projects that lie on the disk. */
let listed: string[] = [];

const { fromAnotherWindow, openProject, projects } = await import('./projects.svelte');

describe('the name in the list', () => {
  it('is that of the project where it is open, which has always one', () => {
    projects.list = ['one', 'two'].map((id) => ({ id, name: id }) as ProjectInfo);
    const before = projects.list;
    projects.called('two', '');
    projects.called('two', 'two');
    projects.called('three', 'Three');
    expect(projects.list).toBe(before);
    projects.called('two', 'Second');
    expect(projects.list.map((p) => p.name)).toEqual(['one', 'Second']);
    projects.list = [];
  });
});

describe('a project that is made', () => {
  it('stands once in the list, also where the list was read again before it was told of', async () => {
    projects.list = [];
    vi.mocked(projectCreate).mockImplementationOnce(async (name) => {
      // It lies on the disk, and what was written there is told and read again first.
      listed = ['new'];
      await projects.load();
      return { id: 'new', name } as ProjectInfo;
    });
    await projects.create('New');
    expect(projects.list).toEqual([{ id: 'new', name: 'New' }]);
    listed = [];
    projects.list = [];
  });
});

describe('a project open in two windows', () => {
  it('takes what the other window wrote, where it is open here, and leaves the rest', async () => {
    const { project: here } = await openProject('one');
    const { project: other } = await openProject('two');
    // The other window: a copy of the same project, a change made in it.
    const there = new Project(null);
    there.load(Y.encodeStateAsUpdate(here.doc), []);
    const written: Uint8Array[] = [];
    there.doc.on('update', (u: Uint8Array) => written.push(u));
    const a = there.addChild(PROJECT, { title: 'From the other window' })!;
    for (const u of written) fromAnotherWindow('one', u);
    expect(here.node(a)?.title).toBe('From the other window');
    expect(other.node(a)).toBeUndefined();
    // A project closed here takes nothing more.
    await here.close();
    expect(() => fromAnotherWindow('one', written[0])).not.toThrow();
  });

  it('has what the other window wrote while it was being read from the disk', async () => {
    const written: Uint8Array[] = [];
    vi.mocked(projectLoad).mockImplementationOnce(async (id) => {
      const loaded = onDisk(id);
      // The other window goes on writing: the first of it comes after the disk was read.
      const there = new Project(null);
      there.load(null, loaded.updates);
      there.doc.on('update', (u: Uint8Array) => written.push(u));
      there.addChild(PROJECT, { title: 'Written meanwhile' });
      for (const u of written) fromAnotherWindow(id, u);
      return loaded;
    });
    const { project } = await openProject('three');
    expect(titles(project)).toEqual(['Written meanwhile']);
    // It is the other window's, which saves it: here nothing is to be saved, nor to be undone.
    expect(project.canUndo).toBe(false);
    // Read again, what came meanwhile then is not applied to it.
    const { project: again } = await openProject('three');
    expect(titles(again)).toEqual([]);
  });

  it('is listed no more in this one when it was deleted in the other, though it is saved here after', async () => {
    listed = ['four', 'five'];
    await projects.load();
    const { project } = await openProject('four');
    expect(await projects.gone('four')).toBe(false);
    // Another one that was made since the list was read is there.
    listed = ['five', 'six'];
    expect(await projects.gone('four')).toBe(true);
    expect(await projects.gone('six')).toBe(false);
    await projects.load();
    project.addChild(PROJECT, { title: 'Last words' });
    await project.close();
    expect(projectSaveState).toHaveBeenCalled();
    expect(projects.list.map((p) => p.id)).toEqual(['five', 'six']);
  });
});

describe('a project that an earlier version wrote, opened after the first start', () => {
  /** What was done on the disk, in its order. */
  let written: { what: 'kept' | 'appended'; bytes: Uint8Array }[];
  const holds = (state: Uint8Array | null, updates: Uint8Array[] = []) =>
    vi.mocked(projectLoad).mockImplementationOnce(async (id) => ({
      info: { id, name: 'Captions' } as ProjectInfo,
      state,
      updates,
    }));

  beforeEach(() => {
    written = [];
    vi.mocked(projectKeepVersion).mockImplementation(async (_id, bytes) => {
      written.push({ what: 'kept', bytes });
    });
    vi.mocked(projectAppend)
      .mockReset()
      .mockImplementation(async (_id, bytes) => {
        written.push({ what: 'appended', bytes });
      });
    vi.mocked(projectSaveState).mockClear();
  });
  afterEach(() => {
    delete document.documentElement.dataset.phone;
    vi.mocked(projectKeepVersion).mockReset();
    vi.mocked(projectAppend).mockReset();
  });

  it('is kept as it stood, then brought into shape on the disk, and opens with all that it held', async () => {
    const old = stateOf(CAPTIONS);
    holds(old);
    const { project } = await openProject('old');
    expect(branchText(project, firstOf(project))).toBe(
      branchText(shapedOf(CAPTIONS), firstOf(project)),
    );
    expect(written.map(({ what }) => what)).toEqual(['kept', 'appended']);
    expect(written[0].bytes).toEqual(old);
    // Said to be the program's own, which the writer did not write; and nothing of it is written again.
    expect(vi.mocked(projectAppend).mock.calls[0].slice(2)).toEqual([
      true,
      expect.any(Number),
      true,
    ]);
    expect(project.canUndo).toBe(false);
    expect(project.unwritten).toBe(false);
    // Opened once more, it is as any other.
    holds(old, [written[1].bytes]);
    await openProject('old');
    expect(written).toHaveLength(2);
  });

  it('is kept so too where it would have opened as it stood', async () => {
    const old = oldState();
    holds(old);
    const { project } = await openProject('maps');
    expect(needsMigration(project.doc)).toBe(false);
    expect(written.map(({ what }) => what)).toEqual(['kept', 'appended']);
    expect(written[0].bytes).toEqual(old);
  });

  it('is refused with nothing written where it cannot be brought into shape, or cannot be kept', async () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    holds(strangeState().state);
    await expect(openProject('strange')).rejects.toThrow(EarlierForm);
    said.mockRestore();
    vi.mocked(projectKeepVersion).mockRejectedValueOnce(new Error('the disk is full'));
    holds(stateOf(CAPTIONS));
    await expect(openProject('old')).rejects.toThrow('the disk is full');
    expect(written).toEqual([]);
  });

  it('waits for a computer on a phone, which keeps no versions: it is not opened there, nor marked as converted', async () => {
    document.documentElement.dataset.phone = '';
    holds(stateOf(CAPTIONS));
    await expect(openProject('old')).rejects.toThrow(EarlierForm);
    // Also one that could be shown as it stands.
    holds(oldState());
    await expect(openProject('maps')).rejects.toThrow(EarlierForm);
    expect(written).toEqual([]);
    holds(null);
    const { project } = await openProject('new');
    expect(formOf(project.doc)).toBe(FORM);
    await project.close();
  });

  it('is none that this version wrote, with all there is in one, and none with nothing in it', async () => {
    const p = new Project(null);
    intoProject(everything(), p);
    p.begin('Medea');
    // Every type brings a kind, by its design having it.
    const { type, design } = p.node(PROJECT)!.heldType!;
    p.holdType(PROJECT, { type, design: { ...design, kinds: { text: { name: 'Text' } } } });
    holds(Y.encodeStateAsUpdate(p.doc));
    await openProject('medea');
    holds(null);
    const { project } = await openProject('new');
    expect(project.node(PROJECT)?.title).toBe('Captions');
    expect(projectKeepVersion).not.toHaveBeenCalled();
    await project.close();
  });
});
