import { beforeEach, describe, expect, it, vi } from 'vitest';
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
vi.mock('./open.svelte', () => ({
  theNotebook: {
    get current() {
      return api.opened;
    },
    open: async () => api.opened,
  },
}));

const { Notebook } = await import('./model/notebook.svelte');
const { readAsElements, snippetsIntoMap, topmostDragged } = await import('./into-map');
const { files } = await import('$lib/files/store.svelte');
const { openProjects } = await import('$lib/project/open-projects.svelte');
type Notebook = InstanceType<typeof Notebook>;

const words = (inlines: Inline[]) => inlines.map((i) => (i.kind === 'text' ? i.text : '')).join('');

/** What a text holds, in short: a paragraph by its words, a figure by its file. */
const shape = (blocks: Block[]) =>
  blocks.map((b) =>
    b.kind === 'paragraph' ? words(b.content) : b.kind === 'figure' ? `figure ${b.file}` : b.kind,
  );

let nb: Notebook;

beforeEach(() => {
  vi.clearAllMocks();
  nb = new Notebook();
  api.opened = nb;
  api.notebookToLibrary.mockResolvedValue({});
  vi.spyOn(files, 'reload').mockResolvedValue();
});

/** A text snippet of these lines, each a paragraph. */
function text(name: string, lines: string): string {
  const id = nb.addTextSnippet({
    name,
    about: { way: 'written', device: 'Owl’s desk', writer: 'Pallas' },
  });
  nb.addText(id, lines);
  return id;
}

/** An image snippet of a picture from the web, which the notebook holds alone. */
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

describe('a snippet read as an element', () => {
  it('a text snippet is an element with its name and its text as it is, of no kind', async () => {
    const id = text('Owls', 'Owls hunt.\nThey see well.');
    const { carried } = await readAsElements(nb, [id]);
    expect(carried.elements).toHaveLength(1);
    const [e] = carried.elements;
    expect(words(e.name)).toBe('Owls');
    expect(shape(e.text)).toEqual(['Owls hunt.', 'They see well.']);
    expect(e.facts).toEqual({});
    expect(e.children).toEqual([]);
    expect(carried.kinds).toEqual([]);
    expect(carried.references).toEqual([]);
  });

  it('an image snippet is an element of one figure, its file put among the library’s with its origin first', async () => {
    const id = image('An owl');
    const { carried } = await readAsElements(nb, [id]);
    expect(api.notebookToLibrary).toHaveBeenCalledWith(HASH, 'https://owls.example/owl.png');
    const [e] = carried.elements;
    expect(words(e.name)).toBe('An owl');
    expect(e.text).toMatchObject([{ kind: 'figure', file: HASH, alt: 'An owl' }]);
    // Given an id of its own where it is made, not the snippet's.
    expect((e.text[0] as { id: string }).id).toBe('');
  });

  it('an image whose file could not be put in the library is left out, and said', async () => {
    api.notebookToLibrary.mockRejectedValue(new Error('no'));
    const { carried } = await readAsElements(nb, [image('An owl')]);
    expect(carried.elements[0].text).toEqual([]);
    expect(api.notifyError).toHaveBeenCalled();
  });

  it('carries nothing of what is known of a snippet', async () => {
    const id = text('Owls', 'Owls hunt.');
    const { carried } = await readAsElements(nb, [id, image('An owl')]);
    const said = JSON.stringify(carried);
    expect(said).not.toContain('Owl’s desk');
    expect(said).not.toContain('Pallas');
    expect(said).not.toContain('written');
    expect(said).not.toContain('owls.example');
  });
});

describe('a stack read as elements', () => {
  it('is an element of its name whose text is its snippets one after another, an element under it for each stack in it, the snippets first', async () => {
    const a = text('A', 'First.');
    const pic = image('Picture');
    const b = text('B', 'Second.');
    const c = text('C', 'Deeper.');
    const inner = stack('Inner', [c]);
    const empty = stack('Empty', []);
    // Laid in with a stack before the snippets: they are read first all the same.
    const outer = stack('Outer', [inner, a, pic, empty, b]);
    const { carried, into } = await readAsElements(nb, [outer]);
    expect(carried.elements).toHaveLength(1);
    const [e] = carried.elements;
    expect(words(e.name)).toBe('Outer');
    expect(shape(e.text)).toEqual(['First.', `figure ${HASH}`, 'Second.']);
    expect(e.children.map((c) => words(c.name))).toEqual(['Inner', 'Empty']);
    expect(shape(e.children[0].text)).toEqual(['Deeper.']);
    expect(e.children[1].text).toEqual([]);
    // A snippet in a stack went into the stack's element.
    expect(into.get(a)).toBe(outer);
    expect(into.get(c)).toBe(inner);
    expect(into.get(inner)).toBe(inner);
  });

  it('what lies in a stack dragged with it goes with the stack, once', async () => {
    const a = text('A', 'One.');
    const s = stack('S', [a]);
    const b = text('B', 'Two.');
    expect(topmostDragged(nb, [a, s, b, b, 'gone'])).toEqual([s, b]);
    const { carried } = await readAsElements(nb, [a, s, b]);
    expect(carried.elements.map((e) => words(e.name))).toEqual(['S', 'B']);
  });
});

describe('links among what is dragged', () => {
  it('go as links between the elements; a link to what is not dragged stays behind; one within a stack’s text is none', async () => {
    const a = text('A', 'One.');
    const b = text('B', 'Two.');
    const c = text('C', 'Three.');
    const d = text('D', 'Four.');
    const s = stack('S', [c, d]);
    const left = text('Left', 'Behind.');
    nb.addLink(a, b);
    nb.addLink(a, c);
    nb.addLink(c, d);
    nb.addLink(b, left);
    const { carried } = await readAsElements(nb, [a, b, s]);
    const pairs = carried.links.map((l) => [l.from, l.to].sort().join('-'));
    expect(pairs.sort()).toEqual([[a, b].sort().join('-'), [a, s].sort().join('-')].sort());
  });
});

describe('made in a project', () => {
  function project() {
    const p = new Project(null);
    p.begin('Wrath');
    const element = p.addChild(PROJECT)!;
    vi.spyOn(openProjects, 'all').mockReturnValue([
      { id: 'p1', project: p } as unknown as ReturnType<typeof openProjects.all>[number],
    ]);
    return { p, element };
  }

  it('are made under the element given, in one step of undo, and each snippet and stack says where it went', async () => {
    const { p, element } = project();
    const a = text('A', 'One.');
    const c = text('C', 'Deeper.');
    const inner = stack('Inner', [c]);
    const outer = stack('Outer', [a, inner]);
    const made = await snippetsIntoMap(p, [outer], { under: element });
    expect(made).toHaveLength(1);
    const tree = p.tree();
    expect(tree.children.get(element)).toEqual(made);
    expect(
      readTitle(p.fragment(made[0], 'title')!).map((i) => (i.kind === 'text' ? i.text : '')),
    ).toEqual(['Outer']);
    expect(shape(readBody(p.fragment(made[0], 'body')!))).toEqual(['One.']);
    const [under] = tree.children.get(made[0])!;
    expect(shape(readBody(p.fragment(under, 'body')!))).toEqual(['Deeper.']);
    expect(p.node(made[0])!.kind).toBeFalsy();

    expect(nb.stacks.get(outer)!.went).toMatchObject([
      { what: 'element', project: 'p1', name: 'Wrath', element: made[0], called: 'Outer' },
    ]);
    expect(nb.snippet(a)!.went).toMatchObject([{ what: 'element', element: made[0] }]);
    expect(nb.snippet(c)!.went).toMatchObject([
      { what: 'element', element: under, called: 'Inner' },
    ]);

    p.undo();
    expect(p.tree().children.get(element) ?? []).toEqual([]);
    // What it said of where it went is kept.
    expect(nb.snippet(a)!.went).toHaveLength(1);
  });

  it('nothing is made of what is gone, and nothing is said', async () => {
    const { p, element } = project();
    expect(await snippetsIntoMap(p, ['gone'], { under: element })).toEqual([]);
    expect(p.tree().children.get(element) ?? []).toEqual([]);
  });
});
