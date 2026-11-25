import { Slice } from 'prosemirror-model';
import { EditorState, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { Reference } from '$lib/api/library';
import { copiedBlocks } from '$lib/editor/clipboard';
import { bodySchema } from '$lib/editor/schema';
import { Project } from '$lib/project/model/project.svelte';
import { readBody, type Block, type Inline } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';

const HASH = 'a'.repeat(64);
const PDF = 'd'.repeat(64);

const api = vi.hoisted(() => ({
  libraryAdd: vi.fn(),
  libraryGet: vi.fn(),
  notebookToLibrary: vi.fn(),
  notify: vi.fn(),
  notifyError: vi.fn(),
  show: vi.fn(),
  opened: null as unknown,
}));

vi.mock('$lib/api/library', async (original) => ({
  ...(await original<typeof import('$lib/api/library')>()),
  libraryAdd: api.libraryAdd,
  libraryGet: api.libraryGet,
  libraryList: vi.fn(async () => ({ entries: [], collections: [], warnings: [], file: '' })),
}));
vi.mock('$lib/api/notebook', async (original) => ({
  ...(await original<typeof import('$lib/api/notebook')>()),
  notebookToLibrary: api.notebookToLibrary,
}));
vi.mock('$lib/ui/toast.svelte', async (original) => ({
  ...(await original<typeof import('$lib/ui/toast.svelte')>()),
  notify: api.notify,
  notifyError: api.notifyError,
  toasts: { show: api.show },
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
const out = await import('./out');
const { library } = await import('$lib/state/library.svelte');
const { files } = await import('$lib/files/store.svelte');
const { openProjects } = await import('$lib/project/open-projects.svelte');
type Notebook = InstanceType<typeof Notebook>;

/** A reference as the library gives it back when it is added. */
function saved(id: string, title: string): Reference {
  return {
    id,
    key: id,
    type: 'online',
    fields: { title },
    names: {},
    attachments: [],
    added: '',
    modified: '2026-11-15T10:00:00Z',
    summary: { id, key: id, type: 'online', title } as Reference['summary'],
    files: [],
    collections: [],
  };
}

/** A paragraph at the end of a snippet, of runs of words, each taken in a passage where one is given. */
function paragraph(nb: Notebook, snippet: string, runs: [string, string | null][], kind = 'text') {
  nb.transact(() => {
    const fragment = nb.fragment(snippet)!;
    // The empty paragraph a new snippet begins with gives way.
    const first = fragment.get(0);
    if (
      fragment.length === 1 &&
      first instanceof Y.XmlElement &&
      first.toArray().every((c) => c instanceof Y.XmlText && !c.toString())
    )
      fragment.delete(0, 1);
    const el = new Y.XmlElement('paragraph');
    el.setAttribute('kind', kind);
    el.setAttribute('indent', 0 as unknown as string);
    const text = new Y.XmlText();
    el.insert(0, [text]);
    fragment.insert(fragment.length, [el]);
    let at = 0;
    for (const [words, passage] of runs) {
      text.insert(at, words, passage ? { taken: { passage } } : {});
      at += words.length;
    }
  });
}

/** A project begun, with one element to write in. */
function project() {
  const p = new Project(null);
  p.begin('Wrath');
  const element = p.addChild(PROJECT)!;
  return { p, element, body: () => readBody(p.fragment(element, 'body')!) };
}

/** What a paragraph holds, in short: words as they are, a citation as [ids locator]. */
function said(content: Inline[]): string {
  return content
    .map((i) =>
      i.kind === 'text'
        ? i.text
        : i.kind === 'citation'
          ? `[${i.items.map((c) => [c.id, c.locator, c.label].filter(Boolean).join(' ')).join(';')}]`
          : `<${i.kind}>`,
    )
    .join('');
}

function shape(blocks: Block[]): string[] {
  return blocks.map((b) =>
    b.kind === 'paragraph'
      ? `${b.name}: ${said(b.content)}`
      : `${b.kind}${b.kind === 'figure' ? ` ${b.file}` : ''}`,
  );
}

const marksOf = (blocks: Block[]) =>
  blocks.flatMap((b) =>
    b.kind === 'paragraph'
      ? b.content.flatMap((i) => (i.kind === 'text' ? Object.keys(i.marks) : []))
      : [],
  );

let nb: Notebook;
let views: EditorView[] = [];

/**
 * Snippets and stacks put into a text being written that holds nothing, as
 * a drop puts them; with what the text then holds, its empty paragraph left
 * out.
 */
async function putIn(ids: string[]) {
  const { p } = project();
  const view = editor('');
  await out.snippetsIntoText(p, view, null, ids);
  const body = () =>
    (copiedBlocks(new Slice(view.state.doc.content, 0, 0), bodySchema) ?? []).filter(
      (b) => b.kind !== 'paragraph' || b.content.length > 0,
    );
  return { p, body };
}

beforeEach(() => {
  vi.clearAllMocks();
  nb = new Notebook();
  api.opened = nb;
  library.entries = [];
  library.loaded = true;
  vi.spyOn(files, 'reload').mockResolvedValue();
  api.libraryGet.mockRejectedValue(new Error('not found'));
});

afterEach(() => {
  for (const v of views) v.destroy();
  views = [];
  vi.restoreAllMocks();
});

describe('what goes from a snippet into a text', () => {
  it('the writer’s own words arrive as they are, with their kinds and marks', async () => {
    const snippet = nb.addSnippet();
    paragraph(nb, snippet, [['A heading', null]], 'heading');
    nb.transact(() => {
      const el = nb.fragment(snippet)!.get(0) as Y.XmlElement;
      (el.get(0) as Y.XmlText).format(2, 7, { em: {} });
    });
    paragraph(nb, snippet, [['My own words.', null]]);
    const { body } = await putIn([snippet]);
    expect(shape(body())).toEqual(['heading: A heading', 'text: My own words.']);
    expect(marksOf(body())).toContain('em');
    expect(nb.snippet(snippet)!.went.map((w) => w.what)).toEqual(['text']);
  });

  it('a text snippet from a page arrives as its paragraphs as they are: nothing quoted, nothing cited, no reference made', async () => {
    const source = nb.addSource({
      sort: 'web',
      url: 'https://owls.example/night',
      title: 'Owls at night',
      read: '2026-11-15T09:00:00Z',
    });
    const snippet = nb.addTextSnippet({ name: 'Owls', sources: [source], first: 'Owls hunt.' });
    nb.addText(snippet, 'Owls hunt.\nThey see well.');
    const { body } = await putIn([snippet]);
    expect(shape(body())).toEqual(['text: Owls hunt.', 'text: They see well.']);
    expect(api.libraryAdd).not.toHaveBeenCalled();
    expect(nb.sources.get(source)!.reference).toBeUndefined();
    expect(nb.snippet(snippet)!.went.map((w) => w.what)).toEqual(['text']);
  });

  it('words taken in a note of the old shape arrive as text too, without their mark, nothing cited', async () => {
    const source = nb.addSource({ sort: 'web', url: 'https://a.example', title: 'A', read: '' });
    const passage = nb.addPassage(source, 'they see well');
    const snippet = nb.addSnippet();
    paragraph(nb, snippet, [
      ['Some say ', null],
      ['they see well', passage],
    ]);
    nb.addText(snippet, 'Owls hunt.', passage);
    const { body } = await putIn([snippet]);
    expect(shape(body())).toEqual(['text: Some say they see well', 'text: Owls hunt.']);
    expect(marksOf(body())).not.toContain('taken');
    expect(api.libraryAdd).not.toHaveBeenCalled();
    expect(nb.snippet(snippet)!.went.map((w) => w.what)).toEqual(['text']);
  });

  it('an image snippet is the figure of its picture, and its file is put among the library’s with its origin', async () => {
    const source = nb.addSource({
      sort: 'web',
      url: 'https://owls.example/owl.png',
      title: '',
      read: '',
    });
    nb.holdFile({ hash: HASH, name: 'owl.png', extension: 'png' }, source);
    const snippet = nb.addImageSnippet(
      { hash: HASH, name: 'owl.png', extension: 'png', alt: 'An owl' },
      { sources: [source] },
    );
    api.notebookToLibrary.mockResolvedValue({});
    const { body } = await putIn([snippet]);
    expect(api.notebookToLibrary).toHaveBeenCalledWith(HASH, 'https://owls.example/owl.png');
    expect(body()).toMatchObject([{ kind: 'figure', file: HASH, alt: 'An owl' }]);
    expect(nb.snippet(snippet)!.went.map((w) => w.what)).toEqual(['figure']);
  });

  it('a picture is the figure it is, and its file is put among the library’s with its origin', async () => {
    const source = nb.addSource({
      sort: 'web',
      url: 'https://owls.example/owl.png',
      title: '',
      read: '',
    });
    const snippet = nb.addSnippet();
    nb.holdFile({ hash: HASH, name: 'owl.png', extension: 'png' }, source);
    nb.addFigure(snippet, { hash: HASH, name: 'owl.png', extension: 'png', alt: 'An owl' });
    api.notebookToLibrary.mockResolvedValue({});
    const { body } = await putIn([snippet]);
    expect(api.notebookToLibrary).toHaveBeenCalledWith(HASH, 'https://owls.example/owl.png');
    expect(files.reload).toHaveBeenCalled();
    const [figure] = body();
    expect(figure).toMatchObject({ kind: 'figure', file: HASH, alt: 'An owl' });
    // Given an id of its own, not the snippet's.
    const inSnippet = nb.snippet(snippet)!.pieces[0];
    expect(inSnippet.kind === 'figure' && (figure as { id: string }).id).not.toBe(
      inSnippet.kind === 'figure' ? (inSnippet.blocks[0] as { id: string }).id : '',
    );
    expect(nb.snippet(snippet)!.went.map((w) => w.what)).toEqual(['figure']);
  });

  it('a picture whose file could not be put among the library’s is left out, and said', async () => {
    const snippet = nb.addSnippet();
    nb.holdFile({ hash: HASH, name: 'owl.png', extension: 'png' }, null);
    nb.addFigure(snippet, { hash: HASH, name: 'owl.png', extension: 'png' });
    api.notebookToLibrary.mockRejectedValue(new Error('no'));
    const { body } = await putIn([snippet]);
    expect(body()).toEqual([]);
    expect(api.notifyError).toHaveBeenCalled();
  });

  it('a file that is no picture is left out; a snippet of nothing else says so', async () => {
    const snippet = nb.addSnippet();
    nb.addFile(snippet, { hash: PDF, name: 'paper.pdf', extension: 'pdf' });
    const { body } = await putIn([snippet]);
    expect(body()).toEqual([]);
    expect(api.notify).toHaveBeenCalledWith('A file does not go into a text');
    expect(nb.snippet(snippet)!.went).toEqual([]);

    const mixed = nb.addSnippet();
    paragraph(nb, mixed, [['Read this.', null]]);
    nb.addFile(mixed, { hash: PDF, name: 'paper.pdf', extension: 'pdf' });
    const into = await putIn([mixed]);
    expect(shape(into.body())).toEqual(['text: Read this.']);
    expect(api.notify).toHaveBeenCalledTimes(1);
  });

  it('the snippet says where it went: the project and its name', async () => {
    const snippet = nb.addSnippet();
    paragraph(nb, snippet, [['Mine.', null]]);
    const { p } = project();
    vi.spyOn(openProjects, 'all').mockReturnValue([
      { id: 'p1', project: p } as unknown as ReturnType<typeof openProjects.all>[number],
    ]);
    await out.snippetsIntoText(p, editor(), null, [snippet]);
    expect(nb.snippet(snippet)!.went).toMatchObject([
      { what: 'text', project: 'p1', name: 'Wrath' },
    ]);
  });

  it('a stack is its snippets one after another, then the stacks in it, and it says what of it arrived', async () => {
    const a = nb.addTextSnippet({ name: 'A' });
    nb.addText(a, 'First.');
    const b = nb.addTextSnippet({ name: 'B' });
    nb.addText(b, 'Second.');
    const c = nb.addTextSnippet({ name: 'C' });
    nb.addText(c, 'Deeper.');
    const inner = nb.addStack({ name: 'Inner' });
    nb.layInStack(inner, [c]);
    const outer = nb.addStack({ name: 'Outer' });
    nb.layInStack(outer, [inner, a, b]);
    // The snippet in it dragged with it goes in once.
    const { body } = await putIn([outer, a]);
    expect(shape(body())).toEqual(['text: First.', 'text: Second.', 'text: Deeper.']);
    expect(nb.stacks.get(outer)!.went.map((w) => w.what)).toEqual(['text']);
    expect(nb.stacks.get(inner)!.went.map((w) => w.what)).toEqual(['text']);
    expect(nb.snippet(c)!.went.map((w) => w.what)).toEqual(['text']);
  });
});

describe('put in as a quotation', () => {
  it('a text snippet’s paragraphs are quotations, with the citation of its source after the last, the source made a reference once', async () => {
    const source = nb.addSource({
      sort: 'web',
      url: 'https://owls.example/night',
      title: 'Owls at night',
      read: '2026-11-15T09:00:00Z',
    });
    const snippet = nb.addTextSnippet({ name: 'Owls', sources: [source] });
    nb.addText(snippet, 'Owls hunt.\nThey see well.');
    api.libraryAdd.mockResolvedValue(saved('r1', 'Owls at night'));
    // Asked twice at once: the source is still made a reference once.
    const [one, two] = await Promise.all([
      out.arrivalOf(nb, [snippet], 'quotation'),
      out.arrivalOf(nb, [snippet], 'quotation'),
    ]);
    expect(api.libraryAdd).toHaveBeenCalledTimes(1);
    expect(api.libraryAdd.mock.calls[0][0]).toMatchObject({
      type: 'online',
      fields: { title: 'Owls at night', url: 'https://owls.example/night', urldate: '2026-11-15' },
    });
    expect(nb.sources.get(source)!.reference).toBe('r1');
    expect(library.get('r1')).toBeTruthy();
    expect(api.show).toHaveBeenCalledTimes(1);
    for (const what of [one!, two!]) {
      expect(shape(what.blocks)).toEqual(['quote: Owls hunt.', 'quote: They see well. [r1]']);
      expect(what.cited).toEqual(['r1']);
      expect(what.inline).toBe(false);
      expect([...what.snippets.get(snippet)!]).toEqual(['quotation']);
    }
  });

  it('a source that is a reference with a place is cited at that place, and nothing is made; with no source, nothing is cited', async () => {
    const source = nb.addSource({
      sort: 'reference',
      reference: 'nagy',
      locator: '73',
      label: 'line',
    });
    const snippet = nb.addTextSnippet({ sources: [source] });
    nb.addText(snippet, 'The best of the Achaeans.');
    const cited = await out.arrivalOf(nb, [snippet], 'quotation');
    expect(shape(cited!.blocks)).toEqual(['quote: The best of the Achaeans. [nagy 73 line]']);
    expect(api.libraryAdd).not.toHaveBeenCalled();
    const bare = nb.addTextSnippet();
    nb.addText(bare, 'Words from somewhere.');
    const none = await out.arrivalOf(nb, [bare], 'quotation');
    expect(shape(none!.blocks)).toEqual(['quote: Words from somewhere.']);
  });

  it('of a note of the old shape that holds passages, is the old conversion: each passage quoted or cited where it stands', async () => {
    const source = nb.addSource({ sort: 'web', url: 'https://a.example', title: 'A', read: '' });
    const passage = nb.addPassage(source, 'they see well');
    const whole = nb.addPassage(source, 'Owls hunt.');
    const snippet = nb.addSnippet();
    paragraph(nb, snippet, [
      ['Some say ', null],
      ['they see well', passage],
      [' in the dark.', null],
    ]);
    nb.addText(snippet, 'Owls hunt.', whole);
    api.libraryAdd.mockResolvedValue(saved('r2', 'A'));
    const what = await out.arrivalOf(nb, [snippet], 'quotation');
    expect(shape(what!.blocks)).toEqual([
      'text: Some say they see well [r2] in the dark.',
      'quote: Owls hunt. [r2]',
    ]);
  });

  it('stands as paragraphs of its own beside the paragraph it is put in, and the snippet says it went as a quotation', async () => {
    const snippet = nb.addTextSnippet();
    nb.addText(snippet, 'Taken.');
    const { p } = project();
    const view = editor();
    await out.snippetsIntoText(p, view, 3, [snippet], 'quotation');
    const kinds = [] as string[];
    view.state.doc.forEach((n) => kinds.push(`${n.attrs.kind}: ${n.textContent}`));
    expect(kinds.sort()).toEqual(['quote: Taken.', 'text: Before after.']);
    expect(nb.snippet(snippet)!.went.map((w) => w.what)).toEqual(['quotation']);
  });
});

describe('make a reference', () => {
  it('makes each source of a snippet that is none a reference, once, and offers nothing once it is', async () => {
    const web = nb.addSource({ sort: 'web', url: 'https://a.example', title: 'A', read: '' });
    const ref = nb.addSource({ sort: 'reference', reference: 'nagy' });
    const snippet = nb.addTextSnippet({ sources: [web, ref] });
    expect(out.sourcesToMake(nb, snippet).map((s) => s.id)).toEqual([web]);
    api.libraryAdd.mockResolvedValue(saved('r4', 'A'));
    await out.makeReferences(nb, snippet);
    expect(api.libraryAdd).toHaveBeenCalledTimes(1);
    expect(nb.sources.get(web)!.reference).toBe('r4');
    expect(out.sourcesToMake(nb, snippet)).toEqual([]);
  });
});

/** An editor of a text of one paragraph, as a text of a project being written. */
function editor(text = 'Before after.') {
  const place = document.body.appendChild(document.createElement('div'));
  const doc = bodySchema.node('doc', null, [
    bodySchema.node('paragraph', null, text ? [bodySchema.text(text)] : []),
  ]);
  const view = new EditorView(place, { state: EditorState.create({ schema: bodySchema, doc }) });
  views.push(view);
  return view;
}

describe('into a text being written', () => {
  it('own words of one paragraph go in at the point, within the paragraph', async () => {
    const snippet = nb.addSnippet();
    paragraph(nb, snippet, [['mine ', null]]);
    const { p } = project();
    const view = editor();
    await out.snippetsIntoText(p, view, 1 + 'Before '.length, [snippet]);
    expect(view.state.doc.childCount).toBe(1);
    expect(view.state.doc.textContent).toBe('Before mine after.');
  });

  it('a text snippet of one paragraph goes in at the point too', async () => {
    const snippet = nb.addTextSnippet();
    nb.addText(snippet, 'theirs ');
    const { p } = project();
    const view = editor();
    await out.snippetsIntoText(p, view, 1 + 'Before '.length, [snippet]);
    expect(view.state.doc.textContent).toBe('Before theirs after.');
  });

  it('what is pasted holding nothing from a snippet goes in as it is, and costs nothing', () => {
    const { p } = project();
    const slice = new Slice(
      bodySchema.node('doc', null, [bodySchema.node('paragraph', null, [bodySchema.text('Plain')])])
        .content,
      0,
      0,
    );
    expect(out.receivedFromSnippets(p, slice)).toBeNull();
    expect(api.libraryAdd).not.toHaveBeenCalled();
  });

  it('words taken in a note of the old shape, copied and pasted, are text without their mark, nothing cited', async () => {
    const source = nb.addSource({ sort: 'web', url: 'https://b.example', title: 'B', read: '' });
    const passage = nb.addPassage(source, 'One.\nTwo.');
    const snippet = nb.addSnippet();
    nb.addText(snippet, 'One.\nTwo.', passage);
    const taken = bodySchema.marks.taken.create({ passage });
    const content = bodySchema.node('doc', null, [
      bodySchema.node('paragraph', null, [bodySchema.text('One.', [taken])]),
      bodySchema.node('paragraph', null, [bodySchema.text('Two.', [taken])]),
    ]).content;
    const { p } = project();
    const made = await out.receivedFromSnippets(p, new Slice(content, 1, 1))!;
    const lines: string[] = [];
    made.content.forEach((n) => lines.push(`${n.attrs.kind}: ${n.textContent}`));
    expect(lines).toEqual(['text: One.', 'text: Two.']);
    let marked = false;
    made.content.descendants((n) => {
      if (n.marks.some((m) => m.type.name === 'taken') || n.type.name === 'citation') marked = true;
    });
    expect(marked).toBe(false);
    expect(api.libraryAdd).not.toHaveBeenCalled();
    expect(nb.snippet(snippet)!.went.map((w) => w.what)).toEqual(['text']);
  });

  it('a part of a paragraph pasted goes in at the point', async () => {
    const passage = nb.addPassage(null, 'a long passage');
    const taken = bodySchema.marks.taken.create({ passage });
    const content = bodySchema.node('doc', null, [
      bodySchema.node('paragraph', null, [bodySchema.text('long ', [taken])]),
    ]).content;
    const { p } = project();
    const view = editor();
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 8)));
    const made = await out.receivedFromSnippets(p, new Slice(content, 1, 1))!;
    view.dispatch(view.state.tr.replaceSelection(made));
    expect(view.state.doc.childCount).toBe(1);
    expect(view.state.doc.firstChild!.textContent).toBe('Before long after.');
  });
});

describe('the conversion', () => {
  const blocks: Block[] = [
    {
      kind: 'paragraph',
      name: 'text',
      indent: 0,
      content: [
        { kind: 'text', text: 'x', marks: { taken: { passage: 'p1' } } },
        { kind: 'text', text: 'y', marks: { taken: { passage: 'p1' }, em: true } },
        { kind: 'text', text: 'z', marks: { taken: { passage: 'p2' } } },
      ],
    },
    { kind: 'paragraph', name: 'text', indent: 0, content: [] },
  ];

  it('as text keeps the words and their kinds, without the mark taken, and cites nothing', () => {
    const plain = out.plainBlocks(blocks);
    expect(shape(plain.blocks)).toEqual(['text: xyz', 'text: ']);
    expect(marksOf(plain.blocks)).toEqual(['em']);
    expect([...plain.became]).toEqual(['text']);
  });

  it('as a quotation makes the paragraphs with words quotations, the citation after the last', () => {
    const quoted = out.quotedBlocks(blocks, [{ id: 'r' }, { id: 's', locator: '4' }]);
    expect(shape(quoted.blocks)).toEqual(['quote: xyz [r;s 4]', 'text: ']);
    expect(quoted.became.has('quotation')).toBe(true);
  });

  it('as the old conversion cites each unbroken run of taken words, and not the words of a paragraph taken whole', () => {
    const cite = (p: string) => ({ id: `r-${p}` });
    expect(shape(out.convertBlocks(blocks.slice(0, 1), cite).blocks)).toEqual([
      'text: xy [r-p1]z [r-p2]',
    ]);
    expect(shape(out.convertBlocks(blocks.slice(0, 1), cite, true).blocks)).toEqual([
      'text: xy [r-p1]z [r-p2]',
    ]);
  });
});
