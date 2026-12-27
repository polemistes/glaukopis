import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProjectInfo } from '$lib/api/projects';
import { closedHere, closesHere, openHere } from '$lib/projects/elsewhere';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import type { Block } from '$lib/api/text';
import { PROJECT } from '$lib/project/model/types';
import { t } from '$lib/i18n';
import { toasts } from '$lib/ui/toast.svelte';

const api = vi.hoisted(() => ({
  log: [] as string[],
  projects: {
    list: [] as ProjectInfo[],
    remove: vi.fn(),
    restore: vi.fn(),
    closed: vi.fn(),
    folder: vi.fn(),
    folders: [],
  },
  router: { go: vi.fn(), route: { view: 'home' } },
  openProject: vi.fn(),
  projectTrash: vi.fn(),
  confirm: vi.fn(),
  ask: vi.fn(),
  again: vi.fn(),
}));

vi.mock('$lib/projects/projects.svelte', () => ({
  projects: api.projects,
  openProject: api.openProject,
}));
vi.mock('$lib/state/router.svelte', () => ({ router: api.router }));
vi.mock('$lib/ui/confirm.svelte', () => ({ confirm: api.confirm, ask: api.ask }));
vi.mock('$lib/api/projects', () => ({ INBOX: 'inbox', projectTrash: api.projectTrash }));
vi.mock('$lib/projects/changes/closed.svelte', () => ({ closedTrees: { again: api.again } }));

const { documentInto, elementsInto } = await import('./into-document');
const { homeUndo } = await import('$lib/projects/changes/undo.svelte');

const words = (text: string): Block => paragraph([{ kind: 'text', text, marks: {} }]);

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

/** Two documents open in the view: Letters, with a text and two elements, and Book, with a chapter. */
function two(sharing?: ProjectInfo['sharing']) {
  const letters = new Project(null);
  letters.begin('Letters');
  letters.transact(() => writeBody(letters.fragment(PROJECT, 'body')!, [words('Dear all.')]));
  const first = letters.addChild(PROJECT, { title: 'First' })!;
  letters.addChild(first, { title: 'Its page' });
  letters.addChild(PROJECT, { title: 'Second' });
  const book = new Project(null);
  book.begin('Book');
  const chapter = book.addChild(PROJECT, { title: 'Chapter' })!;
  for (const [id, p] of [
    ['letters', letters],
    ['book', book],
  ] as const) {
    closedHere(id);
    openHere(id, p);
  }
  api.projects.list = [
    { id: 'letters', name: 'Letters', sharing } as unknown as ProjectInfo,
    { id: 'book', name: 'Book' } as unknown as ProjectInfo,
  ];
  // The window closes the sides that show a document, which let it go, as the application does.
  closesHere((id) => {
    api.log.push(`close ${id}`);
    setTimeout(() => closedHere(id), 0);
  });
  return { letters, book, first, chapter };
}

beforeEach(() => {
  api.log = [];
  homeUndo.done = [];
  homeUndo.undone = [];
  for (const toast of [...toasts.list]) toasts.dismiss(toast.id);
  api.confirm.mockReset().mockResolvedValue(true);
  api.ask.mockReset().mockResolvedValue('confirm');
  api.projects.remove.mockImplementation(async (id: string) => void api.log.push(`trash ${id}`));
  api.projects.closed.mockImplementation(async () => {});
  api.projects.restore.mockImplementation(async (entry: string) => void api.log.push(entry));
  api.projectTrash.mockResolvedValue([{ entry: 'restore letters', info: { id: 'letters' } }]);
});

describe('a whole document dropped into another', () => {
  it('is asked about, then made one element there with its text and all in it, and goes to the trash', async () => {
    const { letters, book } = two();
    expect(await documentInto('letters', { project: 'book' }, false)).toBe(true);
    expect(api.confirm).toHaveBeenCalledTimes(1);
    expect(branch(book)).toEqual([
      'Book',
      '-Chapter',
      '-Letters',
      '--First',
      '---Its page',
      '--Second',
    ]);
    const made = book.tree().children.get(PROJECT)![1];
    expect(JSON.stringify(book.blocksOf(made))).toContain('Dear all.');
    // What is moved is no copy: it says of no document that it was copied from it.
    expect(book.sourcesOf(made)).toEqual([]);
    expect(api.log).toEqual(['close letters', 'trash letters']);
    expect(letters.tree().sequence).toHaveLength(4);
  });

  it('is brought back from the trash by undo, and what was made of it is taken away', async () => {
    const { book } = two();
    await documentInto('letters', { project: 'book' }, false);
    api.log = [];
    await homeUndo.undo();
    expect(api.log).toEqual(['restore letters']);
    expect(branch(book)).toEqual(['Book', '-Chapter']);
  });

  it('is brought back by undo, and stays where it went too, where it has been written in there since', async () => {
    const { book, chapter } = two();
    await documentInto('letters', { project: 'book' }, false);
    const made = book.tree().children.get(PROJECT)![1];
    book.transact(() => writeBody(book.fragment(made, 'body')!, [words('Written since.')]));
    book.move([chapter], made, 0);
    api.log = [];
    await homeUndo.undo();
    expect(api.log).toEqual(['restore letters']);
    expect(branch(book).slice(0, 3)).toEqual(['Book', '-Letters', '--Chapter']);
    expect(JSON.stringify(book.blocksOf(made))).toContain('Written since.');
  });

  it('stays as it is where the answer is no', async () => {
    const { book } = two();
    api.confirm.mockResolvedValue(false);
    expect(await documentInto('letters', { project: 'book' }, false)).toBe(false);
    expect(branch(book)).toEqual(['Book', '-Chapter']);
    expect(api.log).toEqual([]);
    expect(homeUndo.done).toEqual([]);
  });

  it('goes under the element whose row took it', async () => {
    const { book, chapter } = two();
    await documentInto('letters', { project: 'book', at: chapter }, false);
    expect(branch(book).slice(0, 3)).toEqual(['Book', '-Chapter', '--Letters']);
  });

  it('is copied with Ctrl, with nothing asked, and the copy remembers the document', async () => {
    const { book } = two();
    expect(await documentInto('letters', { project: 'book' }, true)).toBe(true);
    expect(api.confirm).not.toHaveBeenCalled();
    expect(api.log).toEqual([]);
    const made = book.tree().children.get(PROJECT)![1];
    expect(book.sourcesOf(made)).toMatchObject([{ sort: 'element', project: 'letters' }]);
    await homeUndo.undo();
    expect(branch(book)).toEqual(['Book', '-Chapter']);
    expect(api.log).toEqual([]);
  });

  it('is not moved where it is shared, which is said and not asked; it can be copied', async () => {
    const { book } = two({ owner: true } as ProjectInfo['sharing']);
    expect(await documentInto('letters', { project: 'book' }, false)).toBe(false);
    expect(api.ask).toHaveBeenCalledWith(expect.objectContaining({ cancel: '' }));
    expect(api.confirm).not.toHaveBeenCalled();
    expect(branch(book)).toEqual(['Book', '-Chapter']);
    expect(api.log).toEqual([]);
    expect(await documentInto('letters', { project: 'book' }, true)).toBe(true);
    expect(branch(book)).toHaveLength(6);
  });

  it('is not dropped into itself', async () => {
    two();
    expect(await documentInto('book', { project: 'book' }, false)).toBe(false);
    expect(api.confirm).not.toHaveBeenCalled();
  });
});

describe('elements dragged by their rows into another document', () => {
  it('are moved there with all under them, and carried back by undo', async () => {
    const { letters, book, first, chapter } = two();
    expect(
      await elementsInto(
        { project: 'letters', ids: [first] },
        { project: 'book', at: chapter },
        false,
      ),
    ).toBe(true);
    expect(branch(book)).toEqual(['Book', '-Chapter', '--First', '---Its page']);
    expect(branch(letters)).toEqual(['Letters', '-Second']);
    await homeUndo.undo();
    expect(branch(book)).toEqual(['Book', '-Chapter']);
    expect(branch(letters)).toEqual(['Letters', '-First', '--Its page', '-Second']);
  });

  it('are copied with Ctrl, and the copy is taken away by undo', async () => {
    const { letters, book, first } = two();
    expect(
      await elementsInto({ project: 'letters', ids: [first] }, { project: 'book' }, true),
    ).toBe(true);
    expect(branch(book)).toEqual(['Book', '-Chapter', '-First', '--Its page']);
    expect(branch(letters)).toHaveLength(4);
    const made = book.tree().children.get(PROJECT)![1];
    expect(book.sourcesOf(made)).toMatchObject([{ sort: 'element', project: 'letters' }]);
    await homeUndo.undo();
    expect(branch(book)).toEqual(['Book', '-Chapter']);
  });

  it('are kept as a copy that has been written in since, and undo says that it could not be done', async () => {
    const { book, first } = two();
    await elementsInto({ project: 'letters', ids: [first] }, { project: 'book' }, true);
    const made = book.tree().children.get(PROJECT)![1];
    book.transact(() => writeBody(book.fragment(made, 'body')!, [words('Written since.')]));
    await homeUndo.undo();
    expect(branch(book)).toEqual(['Book', '-Chapter', '-First', '--Its page']);
    expect(toasts.list.at(-1)!.message).toBe(t('home-undo-failed'));
    expect(homeUndo.undone).toEqual([]);
    // One that is deleted already is nothing to take away.
    await documentInto('letters', { project: 'book' }, true);
    book.remove([book.tree().children.get(PROJECT)![2]]);
    await homeUndo.undo();
    expect(homeUndo.undone).toHaveLength(1);
  });
});
