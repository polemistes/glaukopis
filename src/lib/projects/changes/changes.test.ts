import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { ProjectInfo } from '$lib/api/projects';
import { closedHere, closesHere, openedHere, openHere } from '../elsewhere';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { toasts } from '$lib/ui/toast.svelte';

const api = vi.hoisted(() => ({
  log: [] as string[],
  projects: {
    list: [] as ProjectInfo[],
    create: vi.fn(),
    duplicate: vi.fn(),
    remove: vi.fn(),
    rename: vi.fn(),
    closed: vi.fn(),
    turn: vi.fn(),
    folder: vi.fn(),
    folders: [],
  },
  router: { go: vi.fn(), route: { view: 'owl' } },
  openProject: vi.fn(),
  confirm: vi.fn(),
}));

vi.mock('../projects.svelte', () => ({
  projects: api.projects,
  openProject: api.openProject,
}));
vi.mock('$lib/state/router.svelte', () => ({ router: api.router }));
vi.mock('$lib/ui/confirm.svelte', () => ({ confirm: api.confirm }));

const { carryElements, copyProject, deleteThings, makeProject, renameProject } =
  await import('./changes');
const { homeUndo } = await import('./undo.svelte');

const info = (id: string, name: string) => ({ id, name }) as ProjectInfo;

beforeEach(() => {
  api.log = [];
  homeUndo.done = [];
  homeUndo.undone = [];
  for (const t of [...toasts.list]) toasts.dismiss(t.id);
  api.projects.create.mockImplementation(async (name: string) => info('x', name));
  api.projects.remove.mockImplementation(async (id: string) => void api.log.push(`trash ${id}`));
  api.projects.closed.mockImplementation(async (id: string) => void api.log.push(`closed ${id}`));
  api.projects.turn.mockImplementation(async (id: string) => {
    api.log.push(`turn ${id}`);
    return () => {};
  });
  api.projects.rename.mockImplementation(
    async (id: string, name: string) => void api.log.push(`rename ${id} ${name}`),
  );
  api.router.go.mockReset();
  closedHere('x');
  closesHere(null);
});

describe('a project made with something in it', () => {
  it('has it from the beginning, with nothing of it to undo, and is not there where that failed', async () => {
    const p = new Project(null);
    p.begin('Iliad');
    const shut = vi.spyOn(p, 'close').mockResolvedValue();
    const names = () => p.tree().sequence.map((id) => p.node(id)!.title);
    api.openProject.mockResolvedValue({ project: p });
    await makeProject('Iliad', null, {
      begun: async (project) => void project.addChild(PROJECT, { title: 'Wrath' }),
    });
    expect(names()).toEqual(['Iliad', 'Wrath']);
    p.undo();
    expect(names()).toEqual(['Iliad', 'Wrath']);
    expect(shut).toHaveBeenCalledOnce();
    const failing = makeProject('Odyssey', null, {
      begun: () => Promise.reject(new Error('the disk is full')),
    });
    await expect(failing).rejects.toThrow('the disk is full');
    expect(api.log.slice(-2)).toEqual(['closed x', 'trash x']);
    // The first alone is there to be undone.
    expect(homeUndo.done).toHaveLength(1);
  });
});

describe('the undo of a project made', () => {
  it('puts it in the trash where it is not open', async () => {
    await makeProject('Iliad', null);
    await homeUndo.undo();
    expect(api.log).toEqual(['closed x', 'trash x']);
    expect(api.router.go).not.toHaveBeenCalled();
  });

  it('closes the sides that show the project first, and trashes it once it is closed', async () => {
    await makeProject('Iliad', null);
    const p = new Project(null);
    openHere('x', p);
    // The window closes the sides, which let the project go, as the application does.
    closesHere((id) => {
      api.log.push(`close ${id}`);
      setTimeout(() => closedHere(id, p), 0);
    });
    await homeUndo.undo();
    expect(api.log).toEqual(['close x', 'closed x', 'trash x']);
    expect(api.router.go).not.toHaveBeenCalled();
    expect(openedHere('x')).toBeUndefined();
  });

  it('leaves the view for the home where the window has no sides to close', async () => {
    await makeProject('Iliad', null);
    const p = new Project(null);
    openHere('x', p);
    // The view goes when the home is gone to, as the application does.
    api.router.go.mockImplementation(() => {
      api.log.push('home');
      setTimeout(() => closedHere('x', p), 0);
    });
    await homeUndo.undo();
    expect(api.log).toEqual(['home', 'closed x', 'trash x']);
    expect(openedHere('x')).toBeUndefined();
  });

  it('does nothing, and keeps the change, where the project stays open', async () => {
    vi.useFakeTimers();
    try {
      await makeProject('Iliad', null);
      openHere('x', new Project(null));
      const shown = vi.spyOn(toasts, 'show');
      const undone = homeUndo.undo();
      await vi.advanceTimersByTimeAsync(20_000);
      await undone;
      expect(api.log).toEqual([]);
      expect(homeUndo.done).toHaveLength(1);
      // Said, as a message that is no failure: it can be undone once the project is closed.
      expect(shown).toHaveBeenLastCalledWith(expect.objectContaining({ kind: 'info' }));
    } finally {
      vi.useRealTimers();
      closedHere('x');
    }
  });
});

describe('a project deleted from the list', () => {
  it('is closed first where it is open, and goes to the trash once it is on disk', async () => {
    api.projects.list = [info('x', 'Iliad')];
    api.confirm.mockResolvedValue(true);
    const p = new Project(null);
    openHere('x', p);
    closesHere((id) => {
      api.log.push(`close ${id}`);
      setTimeout(() => closedHere(id, p), 0);
    });
    expect(await deleteThings({ projects: ['x'], folders: [] })).toBe(true);
    expect(api.log).toEqual(['close x', 'closed x', 'trash x']);
    expect(homeUndo.done).toHaveLength(1);
  });
});

describe('the name of a project', () => {
  it('is written in its own element, in the project open in the view, after the copy the list shows', async () => {
    const p = new Project(null);
    p.begin('Iliad');
    p.undoManager.clear();
    openHere('x', p);
    await renameProject(info('x', 'Iliad'), 'The Iliad');
    expect(api.log).toEqual(['rename x The Iliad']);
    expect(p.name).toBe('The Iliad');
    // Undone from the message, the element is named as it was.
    await homeUndo.undo();
    expect(p.name).toBe('Iliad');
    expect(api.log).toEqual(['rename x The Iliad', 'rename x Iliad']);
  });

  it('opens a project that is not open to name its element, and lets it go', async () => {
    const q = new Project(null);
    q.begin('Odyssey');
    const close = vi.spyOn(q, 'close');
    api.openProject.mockResolvedValue({ project: q });
    await renameProject(info('y', 'Odyssey'), 'Odysseia');
    // Opened once what was written in it before is on disk, as a project opened to be written in is.
    expect(api.log).toEqual(['rename y Odysseia', 'turn y']);
    expect(api.openProject).toHaveBeenCalledWith('y');
    expect(q.name).toBe('Odysseia');
    expect(close).toHaveBeenCalledTimes(1);
  });
});

describe('a copy of a project', () => {
  it('has the name it was given in its own element too, which the list takes its name from', async () => {
    const copy = new Project(null);
    copy.begin('Iliad');
    api.projects.duplicate.mockResolvedValue(info('c', 'Iliad, copy'));
    api.openProject.mockResolvedValue({ project: copy });
    await copyProject(info('x', 'Iliad'), 'Iliad, copy');
    expect(api.openProject).toHaveBeenCalledWith('c');
    expect(copy.name).toBe('Iliad, copy');
    expect(copy.summary().name).toBe('Iliad, copy');
    expect(copy.closed).toBe(true);
  });
});

describe('elements carried between two projects that are not open', () => {
  /** The disk: each project as it was last saved, what is written on it in the order it is, and whether one is full. */
  const disk = new Map<string, Uint8Array>();
  let written: string[] = [];
  let full: string | null = null;
  const kept = (id: string) => {
    const p = new Project(null);
    p.load(disk.get(id)!, []);
    return p;
  };
  function put(id: string, name: string, make: (p: Project) => void = () => {}) {
    const p = new Project(null);
    p.begin(name);
    make(p);
    disk.set(id, Y.encodeStateAsUpdate(p.doc));
  }
  function open() {
    written = [];
    full = null;
    api.openProject.mockImplementation(async (id: string) => {
      const write = async (state: Uint8Array | null) => {
        if (full === id) throw new Error('disk full');
        written.push(id);
        if (state) disk.set(id, state);
      };
      const p = new Project({ append: () => write(null), saveState: write });
      p.load(disk.get(id)!, []);
      return { project: p };
    });
  }

  it('are on the disk where they went before they are taken away where they were', async () => {
    let e = '';
    put('a', 'Iliad', (p) => (e = p.addChild(PROJECT, { title: 'Achilles' })!));
    put('b', 'Odyssey');
    open();
    const back = { parent: PROJECT, before: null };
    // No room there: nothing is taken away, and nothing is said to be moved.
    full = 'b';
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const shown = vi.spyOn(toasts, 'show');
    await carryElements('a', [e], 'b', PROJECT, back, 'carried');
    expect(written).toEqual([]);
    expect(shown.mock.lastCall?.[0]).toMatchObject({ kind: 'error' });
    expect(homeUndo.done).toEqual([]);
    expect(kept('a').node(e)?.title).toBe('Achilles');
    error.mockRestore();

    full = null;
    await carryElements('a', [e], 'b', PROJECT, back, 'carried');
    expect(written[0]).toBe('b');
    expect(kept('a').node(e)).toBeUndefined();
    expect(kept('b').tree().children.get(PROJECT)).toHaveLength(1);
  });

  it('are what they were when the move is undone, with all that hung on them', async () => {
    let [e, h, link] = ['', '', ''];
    put('a', 'Iliad', (p) => {
      e = p.addChild(PROJECT, { title: 'Achilles', body: 'Sing' })!;
      h = p.addChild(PROJECT, { title: 'Hector' })!;
      link = p.addLink(h, e)!;
      p.comment(e, null, 'Look here');
    });
    put('b', 'Odyssey');
    open();
    await carryElements('a', [e], 'b', PROJECT, { parent: PROJECT, before: h }, 'carried');
    expect(kept('a').node(e)).toBeUndefined();
    await homeUndo.undo();
    const a = kept('a');
    expect(a.tree().children.get(PROJECT)).toEqual([e, h]);
    expect(a.comments.on(e)).toHaveLength(1);
    expect(a.links.map((l) => l.id)).toEqual([link]);
    expect(kept('b').tree().children.get(PROJECT) ?? []).toEqual([]);

    // Done again, and written in where it went: undone then, it comes back with what was written.
    await homeUndo.redo();
    expect(kept('a').node(e)).toBeUndefined();
    const there = kept('b');
    const [made] = there.tree().children.get(PROJECT)!;
    there.setTitle(made, 'Achilles, son of Peleus');
    disk.set('b', Y.encodeStateAsUpdate(there.doc));
    await homeUndo.undo();
    expect([...kept('a').nodes.values()].map((n) => n.title)).toContain('Achilles, son of Peleus');
    expect(kept('b').tree().children.get(PROJECT) ?? []).toEqual([]);
  });

  it('let the first go where the second cannot be opened', async () => {
    const first = new Project(null);
    first.begin('Iliad');
    const close = vi.spyOn(first, 'close');
    api.openProject.mockImplementation(async (id: string) => {
      if (id === 'a') return { project: first };
      throw new Error('unreadable');
    });
    const shown = vi.spyOn(toasts, 'show');
    await carryElements('a', ['e'], 'b', 'top', { parent: 'top', before: null }, 'carried');
    expect(close).toHaveBeenCalledTimes(1);
    expect(shown.mock.lastCall?.[0]).toMatchObject({ kind: 'error' });
    expect(homeUndo.done).toEqual([]);
  });
});
