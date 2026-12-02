import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SnippetTree } from './tree/snippets.svelte';
import { Project } from '$lib/project/model/project.svelte';
import { readBody, readTitle, type Block, type Inline } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';

const HASH = 'a'.repeat(64);

const api = vi.hoisted(() => ({
  notebookToLibrary: vi.fn(),
  notifyError: vi.fn(),
  opened: null as unknown,
}));

vi.mock('$lib/api/notebook', async (original) => ({
  ...(await original<typeof import('$lib/api/notebook')>()),
  notebookToLibrary: api.notebookToLibrary,
}));
vi.mock('$lib/ui/toast.svelte', async (original) => ({
  ...(await original<typeof import('$lib/ui/toast.svelte')>()),
  notifyError: api.notifyError,
}));
vi.mock('./tree/open.svelte', () => ({
  theSnippets: {
    get current() {
      return api.opened;
    },
    open: async () => api.opened,
  },
}));

const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const {
  elementsIntoSnippets,
  elementsOf,
  elementsOfIntoSnippets,
  ELEMENTS_OF,
  movesAcross,
  projectIntoSnippets,
  snippetsIntoProject,
} = await import('./between');
const { files } = await import('$lib/files/store.svelte');
const { closedHere, openHere } = await import('$lib/project/elsewhere');
const { putDragged } = await import('$lib/project/elements');

const words = (inlines: Inline[]) => inlines.map((i) => (i.kind === 'text' ? i.text : '')).join('');

/** What a text holds, in short: a paragraph by its words, a figure by its file. */
const shape = (blocks: Block[]) =>
  blocks.map((b) =>
    b.kind === 'paragraph' ? words(b.content) : b.kind === 'figure' ? `figure ${b.file}` : b.kind,
  );

let nb: SnippetTree;

beforeEach(() => {
  vi.clearAllMocks();
  nb = treeKeptNowhere();
  api.opened = nb;
  api.notebookToLibrary.mockResolvedValue({});
  vi.spyOn(files, 'reload').mockResolvedValue();
});

/** A text snippet of these lines, each a paragraph. */
function text(name: string, lines: string): string {
  const id = nb.addTextSnippet({
    name,
    tags: ['birds'],
    about: { way: 'written', device: 'Owl’s desk', writer: 'Pallas' },
  });
  nb.addText(id, lines);
  return id;
}

/** An image snippet of a picture from the web, which Snippets holds alone. */
function image(name: string): string {
  const source = nb.addSource({
    sort: 'web',
    url: 'https://owls.example/owl.png',
    title: '',
    read: '',
  });
  nb.holdFile({ hash: HASH, name: 'owl.png', extension: 'png' }, source);
  return nb.addImageSnippet(
    { hash: HASH, name: 'owl.png', extension: 'png', alt: 'An owl' },
    { name, sources: [source], about: { way: 'image', device: 'Owl’s desk' } },
  );
}

/** A stack of what is given, in that order. */
function stack(name: string, ids: string[]): string {
  const id = nb.addStack({ name });
  nb.layInStack(id, ids);
  return id;
}

/** A project with one element under its top, open in the view as `p1`. */
function project(id = 'p1', name = 'Wrath') {
  const p = new Project(null);
  p.begin(name);
  const element = p.addChild(PROJECT)!;
  p.setTitle(element, 'Chapter');
  closedHere(id);
  openHere(id, p);
  return { p, element };
}

const nameOf = (p: Project, id: string) => words(readTitle(p.fragment(id, 'title')!));
const textOf = (p: Project, id: string) => shape(readBody(p.fragment(id, 'body')!));

describe('which way a drag between two trees goes', () => {
  it('from Snippets into a project it moves, from a project into another tree it copies, and Ctrl does the other', () => {
    expect(movesAcross(true, false)).toBe(true);
    expect(movesAcross(true, true)).toBe(false);
    expect(movesAcross(false, false)).toBe(false);
    expect(movesAcross(false, true)).toBe(true);
  });
});

describe('from Snippets into a project', () => {
  it('a snippet is moved: an element with its name, its text and what it remembers, gone from Snippets', async () => {
    const { p, element } = project();
    const id = text('Owls', 'Owls hunt.\nThey see well.');
    const made = await snippetsIntoProject(p, [id], { under: element }, false);
    expect(made).toHaveLength(1);
    const [e] = made;
    expect(p.tree().children.get(element)).toEqual([e]);
    expect(nameOf(p, e)).toBe('Owls');
    expect(textOf(p, e)).toEqual(['Owls hunt.', 'They see well.']);
    const n = p.node(e)!;
    expect(n.tags).toEqual(['birds']);
    expect(n.made).toBeTruthy();
    expect(n.about).toMatchObject({ way: 'written', device: 'Owl’s desk', writer: 'Pallas' });
    // From no project: no source says it was copied.
    expect(p.sourcesOf(e)).toEqual([]);
    expect(nb.snippet(id)).toBeUndefined();
  });

  it('undone in the project, the snippet is back in Snippets', async () => {
    const { p, element } = project();
    const id = text('Owls', 'Owls hunt.');
    await snippetsIntoProject(p, [id], { under: element }, false);
    p.undo();
    expect(p.tree().children.get(element) ?? []).toEqual([]);
    expect(nb.snippet(id)?.name).toBe('Owls');
  });

  it('with Ctrl it is copied, and stays in Snippets', async () => {
    const { p, element } = project();
    const id = text('Owls', 'Owls hunt.');
    const made = await snippetsIntoProject(p, [id], { under: element }, true);
    expect(made).toHaveLength(1);
    expect(nb.snippet(id)?.name).toBe('Owls');
  });

  it('a stack is an element with its snippets and the stacks in it as elements under it, in their order', async () => {
    const { p, element } = project();
    const a = text('A', 'First.');
    const c = text('C', 'Deeper.');
    const inner = stack('Inner', [c]);
    const b = text('B', 'Second.');
    const outer = stack('Outer', [a, inner, b]);
    const made = await snippetsIntoProject(p, [outer], { under: element }, false);
    expect(made).toHaveLength(1);
    expect(nameOf(p, made[0])).toBe('Outer');
    const under = p.tree().children.get(made[0])!;
    expect(under.map((id) => nameOf(p, id))).toEqual(['A', 'Inner', 'B']);
    expect(textOf(p, under[1])).toEqual([]);
    expect(textOf(p, p.tree().children.get(under[1])![0])).toEqual(['Deeper.']);
    expect(nb.stacks.has(outer)).toBe(false);
    expect(nb.snippet(c)).toBeUndefined();
  });

  it('what lies in a stack dragged with it goes with the stack, once; at a place among what is under', async () => {
    const { p, element } = project();
    const first = p.addChild(element)!;
    const a = text('A', 'One.');
    const s = stack('S', [a]);
    const b = text('B', 'Two.');
    const made = await snippetsIntoProject(
      p,
      [a, s, b, 'gone'],
      { under: element, index: 0 },
      false,
    );
    expect(made.map((id) => nameOf(p, id))).toEqual(['S', 'B']);
    expect(p.tree().children.get(element)).toEqual([...made, first]);
  });

  it('an image snippet is an element of one figure, its file put among the library’s with its origin first', async () => {
    const { p, element } = project();
    const id = image('An owl');
    const [e] = await snippetsIntoProject(p, [id], { under: element }, false);
    expect(api.notebookToLibrary).toHaveBeenCalledWith(HASH, 'https://owls.example/owl.png');
    expect(textOf(p, e)).toEqual([`figure ${HASH}`]);
    expect(p.sourcesOf(e)).toMatchObject([{ sort: 'web', url: 'https://owls.example/owl.png' }]);
  });

  it('where a file could not be put in the library, nothing is carried, and it is said', async () => {
    api.notebookToLibrary.mockRejectedValue(new Error('no'));
    const { p, element } = project();
    const id = image('An owl');
    expect(await snippetsIntoProject(p, [id], { under: element }, false)).toEqual([]);
    expect(api.notifyError).toHaveBeenCalled();
    expect(nb.snippet(id)).toBeDefined();
    expect(p.tree().children.get(element) ?? []).toEqual([]);
  });

  it('links among what is dragged go as associations between the elements', async () => {
    const { p, element } = project();
    const a = text('A', 'One.');
    const b = text('B', 'Two.');
    const left = text('Left', 'Behind.');
    nb.addLink(a, b);
    nb.addLink(b, left);
    const made = await snippetsIntoProject(p, [a, b], { under: element }, false);
    expect(p.links.map((l) => [l.from, l.to])).toEqual([made]);
  });
});

describe('from a project into Snippets', () => {
  it('an element is copied to the top of the box that receives, given the time it came, remembering the project', async () => {
    const { p, element } = project();
    const sub = p.addChild(element)!;
    p.setTitle(sub, 'Section');
    const older = text('Older', 'Before.');
    const made = await elementsIntoSnippets(p, [element], null, false);
    expect(made).toHaveLength(1);
    const [s] = made;
    expect(nb.stacks.get(s)?.name).toBe('Chapter');
    expect(nb.snippet(nb.stacks.get(s)!.snippets[0])?.name).toBe('Section');
    expect(nb.stacks.get(s)?.box).toBe(nb.receiving);
    expect(nb.stacks.get(s)?.made).toBeTruthy();
    expect(nb.project.tree().children.get(nb.receiving)?.[0]).toBe(s);
    expect(nb.snippet(older)).toBeDefined();
    expect(nb.project.sourcesOf(s)).toMatchObject([
      { sort: 'element', project: 'p1', projectName: 'Wrath', name: 'Chapter' },
    ]);
    // The project keeps it.
    expect(p.node(element)).toBeTruthy();
  });

  it('into the box given, where it is one', async () => {
    const { p, element } = project();
    const box = nb.addBox('Later');
    const [s] = await elementsIntoSnippets(p, [element], box, false);
    expect(nb.snippet(s)?.box).toBe(box);
  });

  it('with Ctrl it is moved: gone from the project, and undone in Snippets back in it', async () => {
    const { p, element } = project();
    const [s] = await elementsIntoSnippets(p, [element], null, true);
    expect(nb.snippet(s)?.name).toBe('Chapter');
    expect(p.node(element)).toBeUndefined();
    nb.undo();
    expect(nb.snippet(s)).toBeUndefined();
    expect(p.node(element)).toBeTruthy();
  });

  it('the top of a project is not carried', async () => {
    const { p } = project();
    expect(await elementsIntoSnippets(p, [PROJECT], null, false)).toEqual([]);
  });
});

describe('from the list at the left onto Snippets’ surface', () => {
  it('elements dragged by their rows, named by the project’s id, are copied, and with Ctrl moved', async () => {
    const { p, element } = project('p7', 'Wrath');
    const payload = {
      kind: ELEMENTS_OF,
      data: { project: 'p7', ids: [element] },
      label: 'Chapter',
    };
    const of = elementsOf(payload)!;
    expect(of).toEqual({ project: 'p7', ids: [element] });
    expect(elementsOf({ kind: 'elements', data: {}, label: '' })).toBeNull();
    const [copy] = await elementsOfIntoSnippets(of, null, false);
    expect(nb.snippet(copy)?.name).toBe('Chapter');
    expect(p.node(element)).toBeTruthy();
    const [moved] = await elementsOfIntoSnippets(of, null, true);
    expect(nb.snippet(moved)?.name).toBe('Chapter');
    expect(p.node(element)).toBeUndefined();
  });

  it('a whole project is copied as one stack with its name, holding what stands at its top in its order, the project unchanged', async () => {
    const { p, element } = project('p8', 'Wrath');
    const second = p.addChild(PROJECT)!;
    p.setTitle(second, 'Second');
    const under = p.addChild(element)!;
    p.setTitle(under, 'Section');
    const box = nb.addBox('Greek');
    const stack = (await projectIntoSnippets('p8', 'Wrath', box))!;
    const made = nb.stacks.get(stack)!;
    expect(made.name).toBe('Wrath');
    expect(made.box).toBe(box);
    expect(made.in).toBeNull();
    const held = [...made.snippets, ...made.stacks].map(
      (id) => nb.snippet(id)?.name ?? nb.stacks.get(id)?.name,
    );
    expect(held.sort()).toEqual(['Chapter', 'Second']);
    expect(
      nb.project
        .tree()
        .children.get(stack)!
        .map((id) => nb.project.node(id)!.title),
    ).toEqual(['Chapter', 'Second']);
    expect(nb.project.sourcesOf(made.stacks[0])).toMatchObject([
      { sort: 'element', project: 'p8' },
    ]);
    expect(p.tree().children.get(PROJECT)).toEqual([element, second]);
    expect(p.node(element)).toBeTruthy();
    // One step of undo takes it away.
    nb.undo();
    expect(nb.stacks.get(stack)).toBeUndefined();
  });

  it('a project that holds nothing is not taken', async () => {
    const p = new Project(null);
    p.begin('Empty');
    closedHere('p9');
    openHere('p9', p);
    expect(await projectIntoSnippets('p9', 'Empty', null)).toBeNull();
    expect(nb.stacks.size).toBe(0);
  });
});

describe('from a project into another', () => {
  it('a drop copies, and with Ctrl moves', () => {
    const a = project('pa', 'One');
    const b = project('pb', 'Two');
    const payload = { project: a.p, at: PROJECT, ids: [a.element], grab: { x: 0, y: 0 } };
    const copied = putDragged(b.p, payload, { parent: b.element, index: 0 }, false);
    expect(copied).toHaveLength(1);
    expect(a.p.node(a.element)).toBeTruthy();
    expect(b.p.sourcesOf(copied[0])).toMatchObject([{ sort: 'element', project: 'pa' }]);
    const moved = putDragged(b.p, payload, { parent: b.element, index: 0 }, true);
    expect(moved).toHaveLength(1);
    expect(a.p.node(a.element)).toBeUndefined();
  });
});
