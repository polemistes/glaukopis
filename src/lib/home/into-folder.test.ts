import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProjectInfo } from '$lib/api/projects';
import { closedHere, closesHere, openHere } from '$lib/projects/elsewhere';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { toasts } from '$lib/ui/toast.svelte';

const api = vi.hoisted(() => ({
  log: [] as string[],
  projects: {
    list: [] as ProjectInfo[],
    create: vi.fn(),
    date: vi.fn(),
    remove: vi.fn(),
    restore: vi.fn(),
    closed: vi.fn(),
    closing: vi.fn(),
    folder: vi.fn(),
    folders: [],
  },
  router: { go: vi.fn(), route: { view: 'home' } },
  openProject: vi.fn(),
  projectTrash: vi.fn(),
  again: vi.fn(),
}));

vi.mock('$lib/projects/projects.svelte', () => ({
  projects: api.projects,
  openProject: api.openProject,
}));
vi.mock('$lib/state/router.svelte', () => ({ router: api.router }));
vi.mock('$lib/api/projects', () => ({ INBOX: 'inbox', projectTrash: api.projectTrash }));
vi.mock('$lib/projects/changes/closed.svelte', () => ({ closedTrees: { again: api.again } }));

const { elementsIntoFolder } = await import('./into-folder');
const { homeUndo } = await import('$lib/projects/changes/undo.svelte');

/** The elements under an element, by name, with all under them. */
function branch(p: Project, id: string = PROJECT): string[] {
  const tree = p.tree();
  const out: string[] = [];
  const visit = (at: string, depth: number) => {
    out.push(`${'-'.repeat(depth)}${p.node(at)!.title}`);
    for (const c of tree.children.get(at) ?? []) visit(c, depth + 1);
  };
  visit(id, 0);
  return out;
}

/** The documents made, by their ids, as the core would make them: begun and named, open to be written in. */
let made: Map<string, Project>;
let asked: { name: string; folder: string | null }[];

/** A document open in the view, Letters, with three elements, the first with one under it. */
function letters() {
  const p = new Project(null);
  p.begin('Letters');
  const first = p.addChild(PROJECT, { title: 'First' })!;
  p.addChild(first, { title: 'Its page' });
  const second = p.addChild(PROJECT, { title: 'Second' })!;
  p.addChild(PROJECT, { title: 'Third' });
  closedHere('letters');
  openHere('letters', p);
  return { p, first, second };
}

beforeEach(() => {
  api.log = [];
  made = new Map();
  asked = [];
  homeUndo.done = [];
  homeUndo.undone = [];
  for (const toast of [...toasts.list]) toasts.dismiss(toast.id);
  api.projects.folder.mockImplementation((id: string) => ({ id, name: 'Inbox' }));
  api.projects.create.mockImplementation(async (name: string, folder: string | null) => {
    asked.push({ name, folder });
    const id = `new${asked.length}`;
    const p = new Project(null);
    p.begin(name);
    made.set(id, p);
    closedHere(id);
    openHere(id, p);
    return { id, name } as ProjectInfo;
  });
  api.projects.remove.mockImplementation(async (id: string) => void api.log.push(`trash ${id}`));
  api.projects.closed.mockImplementation(async () => {});
  api.projects.restore.mockImplementation(async (entry: string) => void api.log.push(entry));
  api.projectTrash.mockImplementation(async () =>
    [...made.keys()].map((id) => ({ entry: `restore ${id}`, info: { id } })),
  );
  // The window closes the sides that show a document, which let it go, as the application does.
  closesHere((id) => setTimeout(() => closedHere(id), 0));
});

describe('elements dropped on a folder', () => {
  it('are each a document of its own there, moved out of the document they stood in', async () => {
    const { p, first, second } = letters();
    const ids = await elementsIntoFolder(
      { project: 'letters', ids: [first, second] },
      'inbox',
      false,
    );
    expect(ids).toEqual(['new1', 'new2']);
    expect(asked).toEqual([
      { name: 'First', folder: 'inbox' },
      { name: 'Second', folder: 'inbox' },
    ]);
    expect(branch(made.get('new1')!)).toEqual(['First', '-Its page']);
    expect(branch(made.get('new2')!)).toEqual(['Second']);
    expect(branch(p)).toEqual(['Letters', '-Third']);
    // What is moved is no copy.
    expect(made.get('new1')!.sourcesOf(PROJECT)).toEqual([]);
    expect(homeUndo.done).toHaveLength(1);
  });

  it('undone, the documents go to the trash and the elements stand where they stood; done again, as before', async () => {
    const { p, first, second } = letters();
    await elementsIntoFolder({ project: 'letters', ids: [first, second] }, 'inbox', false);
    await homeUndo.undo();
    expect(api.log).toEqual(['trash new2', 'trash new1']);
    expect(branch(p)).toEqual(['Letters', '-First', '--Its page', '-Second', '-Third']);
    api.log = [];
    await homeUndo.redo();
    expect(api.log).toEqual(['restore new1', 'restore new2']);
    expect(branch(p)).toEqual(['Letters', '-Third']);
  });

  it('are copied with Ctrl: the document keeps them, and each copy remembers it', async () => {
    const { p, first } = letters();
    await elementsIntoFolder({ project: 'letters', ids: [first] }, 'inbox', true);
    expect(branch(p)).toHaveLength(5);
    expect(made.get('new1')!.sourcesOf(PROJECT)).toMatchObject([
      { sort: 'element', project: 'letters' },
    ]);
    await homeUndo.undo();
    expect(api.log).toEqual(['trash new1']);
    expect(branch(p)).toHaveLength(5);
  });

  it('one under another that is dropped goes with it, and is no document of its own', async () => {
    const { p, first } = letters();
    const page = p.tree().children.get(first)![0];
    const ids = await elementsIntoFolder(
      { project: 'letters', ids: [first, page] },
      'inbox',
      false,
    );
    expect(ids).toEqual(['new1']);
    expect(branch(made.get('new1')!)).toEqual(['First', '-Its page']);
  });
});
