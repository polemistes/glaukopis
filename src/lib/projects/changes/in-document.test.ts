import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProjectInfo } from '$lib/api/projects';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { toasts } from '$lib/ui/toast.svelte';
import { closedHere, openHere } from '../elsewhere';

vi.mock('../projects.svelte', () => ({ projects: { list: [] as ProjectInfo[] } }));

const { doneInList, movedInList } = await import('./in-document');
const { homeUndo } = await import('./undo.svelte');

let book: Project;
let ids: string[];
/** The names of the elements as they stand. */
const names = () => (book.tree().children.get(PROJECT) ?? []).map((id) => book.node(id)!.title);
/** An element moved to the end, from the list. */
const last = (id: string) => movedInList('book', book, id, () => book.move([id], PROJECT));
const write = () => {
  book.checkpoint();
  book.setTitle(ids[1], 'Written');
  book.checkpoint();
};
const folder = { message: 'Moved', undo: vi.fn(async () => {}), redo: vi.fn(async () => {}) };

beforeEach(() => {
  book = new Project(null);
  book.begin('Book');
  ids = ['A', 'B', 'C'].map((title) => book.addChild(PROJECT, { title })!);
  book.checkpoint();
  openHere('book', book);
  homeUndo.done = [];
  homeUndo.undone = [];
  folder.undo.mockClear();
});
afterEach(() => {
  closedHere('book', book);
  for (const t of [...toasts.list]) toasts.dismiss(t.id);
});

describe('an element moved from the list', () => {
  it('is undone in its turn among the changes of folders, and says nothing', async () => {
    last(ids[0]);
    homeUndo.remember(folder);
    last(ids[1]);
    // The button of what is said of the folder would undo this now.
    expect(toasts.list).toEqual([]);
    expect(names()).toEqual(['C', 'A', 'B']);
    await homeUndo.undo();
    expect([names(), folder.undo.mock.calls.length]).toEqual([['B', 'C', 'A'], 0]);
    await homeUndo.undo();
    await homeUndo.undo();
    expect([names(), folder.undo.mock.calls.length]).toEqual([['A', 'B', 'C'], 1]);
    for (let n = 0; n < 3; n++) await homeUndo.redo();
    expect(names()).toEqual(['C', 'A', 'B']);
  });

  it('is put back alone where something was written in the document since, and moved again', async () => {
    last(ids[0]);
    write();
    await homeUndo.undo();
    expect(names()).toEqual(['A', 'Written', 'C']);
    await homeUndo.redo();
    expect(names()).toEqual(['Written', 'C', 'A']);
    await homeUndo.undo();
    expect(names()).toEqual(['A', 'Written', 'C']);
  });

  it('is passed over where it was undone in the document itself', async () => {
    homeUndo.remember(folder, { quietly: true });
    last(ids[0]);
    book.undo();
    write();
    await homeUndo.undo();
    expect([names(), folder.undo.mock.calls.length]).toEqual([['A', 'Written', 'C'], 1]);
  });

  it('is not remembered where it did not move', () => {
    expect(movedInList('book', book, ids[0], () => {})).toBe(false);
    expect(homeUndo.done).toEqual([]);
  });

  it('is said to be past undoing where it is gone', async () => {
    homeUndo.remember(folder, { quietly: true });
    last(ids[0]);
    book.remove([ids[0]]);
    await homeUndo.undo();
    expect(toasts.list.map((t) => t.kind)).toEqual(['error']);
    expect(folder.undo).not.toHaveBeenCalled();
  });
});

it('undoes what an element was set as from the list, and nothing else where something was written since', async () => {
  const set = () => doneInList(book, () => book.setAs([ids[0]], 'preface'));
  homeUndo.remember(folder, { quietly: true });
  set();
  await homeUndo.undo();
  expect(book.node(ids[0])!.as).toBeNull();
  await homeUndo.redo();
  expect(book.node(ids[0])!.as).toBe('preface');
  write();
  await homeUndo.undo();
  expect([names()[1], book.node(ids[0])!.as]).toEqual(['Written', 'preface']);
  expect(folder.undo).not.toHaveBeenCalled();
});
