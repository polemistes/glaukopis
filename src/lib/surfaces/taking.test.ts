import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { Folder, ProjectInfo } from '$lib/api/projects';
import { ELEMENTS_OF } from '$lib/projects/elements-of';
import { closedHere, openHere } from '$lib/projects/elsewhere';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import type { Block } from '$lib/api/text';
import { PROJECT } from '$lib/project/model/types';

const api = vi.hoisted(() => ({
  projects: {
    list: [] as ProjectInfo[],
    folders: [] as Folder[],
    loaded: true,
    load: vi.fn(),
    turn: vi.fn(async () => () => {}),
    lastOpened: null as string | null,
  },
  router: { go: vi.fn(), route: { view: 'home' } },
  openProject: vi.fn(),
  holdSurface: vi.fn(),
}));

vi.mock('$lib/projects/projects.svelte', () => ({
  projects: api.projects,
  openProject: api.openProject,
}));
vi.mock('$lib/state/router.svelte', () => ({ router: api.router }));
vi.mock('./open.svelte', () => ({ holdSurface: api.holdSurface }));

const { inStep } = await import('./arranging');
const { arriving, broughtBy, carriedOf, documentsIn, makeOn, takeOntoRow } =
  await import('./taking');
const { portable } = await import('$lib/projects/portable');

const words = (text: string): Block => paragraph([{ kind: 'text', text, marks: {} }]);

/** A document with a text of its own, two chapters and a section under the first. */
function book() {
  const p = new Project(null);
  p.begin('A book');
  writeBody(p.fragment(PROJECT, 'body')!, [words('What the book is about.')]);
  const one = p.addChild(PROJECT, { title: 'One', body: 'The first chapter.' })!;
  const section = p.addChild(one, { title: 'A section', body: 'Of the first.' })!;
  const two = p.addChild(PROJECT, { title: 'Two' })!;
  // How it was drawn where it stood is not brought to a surface.
  p.transact(() => p.yNodes.get(one)!.set('expanded', { on: true, width: 600 }));
  p.transact(() => p.yNodes.get(one)!.set('card', { width: 400 }));
  p.placeOnSurface(PROJECT, { [one]: { x: 50, y: 60 } });
  p.undoManager.clear();
  return { p, one, section, two };
}

function surface() {
  const p = new Project(null);
  p.begin('A surface');
  p.undoManager.clear();
  return p;
}

/** A branch by the names of its elements, each under the one it stands under. */
function branch(p: Project, id: string): string[] {
  const tree = p.tree();
  const out: string[] = [];
  const visit = (at: string, depth: number) => {
    out.push(`${'-'.repeat(depth)}${p.node(at)!.title}`);
    for (const c of tree.children.get(at) ?? []) visit(c, depth + 1);
  };
  visit(id, 0);
  return out;
}

const stateOf = (p: Project) => Array.from(Y.encodeStateVector(p.doc)).join(',');

beforeEach(() => {
  closedHere('book');
  api.openProject.mockReset();
});

describe('what is brought to a surface', () => {
  it('is a document, each document of a folder and of the folders in it, or elements', () => {
    api.projects.list = [
      { id: 'p1', folder: 'f' },
      { id: 'p2' },
      { id: 'p3', folder: 'sub' },
      { id: 'p4', folder: 'other' },
    ] as ProjectInfo[];
    api.projects.folders = [
      { id: 'f', name: 'F', order: 'a' },
      { id: 'sub', name: 'Sub', parent: 'f', order: 'a' },
      { id: 'other', name: 'Other', order: 'b' },
      { id: 'empty', name: 'Empty', order: 'c' },
    ];
    expect(documentsIn('f', api.projects.list, api.projects.folders)).toEqual(['p1', 'p3']);
    expect(broughtBy({ kind: 'project', data: 'p2', label: '' })).toEqual({
      kind: 'documents',
      ids: ['p2'],
    });
    expect(broughtBy({ kind: 'folder', data: 'f', label: '' })).toEqual({
      kind: 'documents',
      ids: ['p1', 'p3'],
    });
    expect(broughtBy({ kind: 'folder', data: 'empty', label: '' })).toBeNull();
    expect(
      broughtBy({ kind: ELEMENTS_OF, data: { project: 'p1', ids: ['x', 'y'] }, label: '' }),
    ).toEqual({ kind: 'elements', project: 'p1', ids: ['x', 'y'] });
    const from = new Project(null);
    expect(
      broughtBy({ kind: 'elements', data: { project: from, at: PROJECT, ids: ['x'] }, label: '' }),
    ).toEqual({ kind: 'open', from, ids: ['x'] });
    // What a surface does not take: references, files, things of a surface itself.
    expect(broughtBy({ kind: 'references', data: ['r'], label: '' })).toBeNull();
    expect(broughtBy({ kind: 'surface-things', data: { ids: ['x'] }, label: '' })).toBeNull();
  });

  it('leaves out of what arrives how it lay and was drawn elsewhere, of each thing and all under it', () => {
    const { p, one } = book();
    const carried = portable(p, [one], 'book');
    expect(carried.elements[0].facts.expanded).toBeDefined();
    expect(carried.elements[0].facts.card).toBeDefined();
    const [arrives] = arriving(carried).elements;
    expect(arrives.facts.expanded).toBeUndefined();
    expect(arrives.facts.card).toBeUndefined();
    expect(arrives.children.length).toBe(1);
  });

  it('makes a copy of a document on the surface, collapsed, remembering where it came from, and writes nothing in the document', async () => {
    const { p, one } = book();
    openHere('book', p);
    const before = stateOf(p);
    const s = surface();
    const carried = await carriedOf({ kind: 'documents', ids: ['book'] });
    const made = inStep(s, () => makeOn(s, carried, PROJECT));
    expect(made.length).toBe(1);
    expect(branch(s, made[0])).toEqual(['A book', '-One', '--A section', '-Two']);
    expect(s.blocksOf(made[0])).toEqual(p.blocksOf(PROJECT));
    // A thing arrives collapsed, of the usual size, and lies nowhere yet.
    const copyOfOne = s.tree().children.get(made[0])![0];
    expect(s.node(copyOfOne)!.expanded).toEqual({ on: false, width: null, height: null });
    expect(s.node(copyOfOne)!.card).toEqual({ width: null, height: null });
    expect(s.node(made[0])!.surface).toEqual({});
    // Each remembers the document and the element it was copied from.
    expect(s.sourcesOf(made[0])).toMatchObject([
      { sort: 'element', project: 'book', projectName: 'A book', element: PROJECT },
    ]);
    expect(s.sourcesOf(copyOfOne)).toMatchObject([
      { sort: 'element', project: 'book', element: one, name: 'One' },
    ]);
    expect(stateOf(p)).toBe(before);
    expect(p.canUndo).toBe(false);
    // The copy is one step of undo on the surface.
    s.undo();
    expect(s.tree().children.get(PROJECT) ?? []).toEqual([]);
  });

  it('opens a document that is not open to read it, and lets it go with nothing written', async () => {
    const { p } = book();
    const before = stateOf(p);
    const close = vi.spyOn(p, 'close').mockResolvedValue();
    const flush = vi.spyOn(p, 'flush');
    api.openProject.mockResolvedValue({ project: p });
    const done = vi.fn(() => expect(close).toHaveBeenCalled());
    api.projects.turn.mockResolvedValueOnce(done);
    const carried = await carriedOf({ kind: 'documents', ids: ['book'] });
    expect(api.openProject).toHaveBeenCalledWith('book');
    expect(close).toHaveBeenCalledTimes(1);
    expect(flush).not.toHaveBeenCalled();
    expect(stateOf(p)).toBe(before);
    expect(carried[0].elements[0].children.length).toBe(2);
    // What opens it meanwhile waits until it is closed.
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('copies elements of a document, each with all under it, into a thing of the surface', async () => {
    const { p, one, two } = book();
    openHere('book', p);
    const s = surface();
    const holder = s.addChild(PROJECT, { title: 'Holder' })!;
    const carried = await carriedOf({ kind: 'elements', project: 'book', ids: [two, one] });
    const made = inStep(s, () => makeOn(s, carried, holder));
    // In the order they were brought.
    expect(branch(s, holder)).toEqual(['Holder', '-Two', '-One', '--A section']);
    expect(made.length).toBe(2);
    expect(p.tree().children.get(PROJECT)).toEqual([one, two]);
  });

  it('copies elements dragged out of a document open in a view', async () => {
    const { p, one } = book();
    openHere('book', p);
    const s = surface();
    const carried = await carriedOf({ kind: 'open', from: p, ids: [one] });
    const made = inStep(s, () => makeOn(s, carried, PROJECT));
    expect(branch(s, made[0])).toEqual(['One', '-A section']);
    expect(s.sourcesOf(made[0])).toMatchObject([{ sort: 'element', project: 'book' }]);
  });
  it('lays a copy on the surface whose row in the list it is dropped on, with a place of its own, and lets the surface go', async () => {
    const { p } = book();
    openHere('book', p);
    const s = surface();
    const there = s.addChild(PROJECT, { title: 'There already' })!;
    s.placeOnSurface(PROJECT, { [there]: { x: 100, y: 40 } });
    s.undoManager.clear();
    const release = vi.fn();
    api.holdSurface.mockResolvedValue({ project: s, release });
    const made = await takeOntoRow('a-surface', { kind: 'project', data: 'book', label: 'A book' });
    expect(api.holdSurface).toHaveBeenCalledWith('a-surface');
    expect(release).toHaveBeenCalledTimes(1);
    expect(made.length).toBe(1);
    expect(s.node(made[0])!.title).toBe('A book');
    // Under what lies there, where the layout lays what has no place; and it stays there.
    const place = s.node(PROJECT)!.surface[made[0]];
    expect(place.x).toBe(100);
    expect(place.y).toBeGreaterThan(40 + 100);
    s.undo();
    expect(s.tree().children.get(PROJECT)).toEqual([there]);
    // What a surface does not take is left alone.
    expect(await takeOntoRow('a-surface', { kind: 'references', data: [], label: '' })).toEqual([]);
  });
});
