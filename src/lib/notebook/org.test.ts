import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { languages } from '$lib/i18n';
import { Notebook, type NotebookPersistence } from './model/notebook.svelte';
import type { Source } from './model/types';
import { orgOfNotebook, orgTag, type OrgWords } from './org';

const HASH = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);

beforeEach(() => {
  languages.current = 'en';
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-05T12:00:00.000Z'));
});
afterEach(() => vi.useRealTimers());

/**
 * A small notebook of each thing: a box of its own beside the first; a
 * named snippet with tags, words of the writer's own, a passage from a page of
 * the web, and what became of it; a snippet of a picture and a file; and a
 * link between the two.
 */
function made() {
  const nb = new Notebook();
  nb.load(null, []);
  const box = nb.addBox('Reading');
  const a = nb.addSnippet({
    name: 'On wrath',
    made: '2026-11-01T10:00:00.000Z',
    tags: ['Homer', 'epic poetry'],
  });
  nb.addText(a, 'The first word is wrath.');
  const web = nb.addSource({
    sort: 'web',
    url: 'https://example.org/iliad',
    title: 'The Iliad online',
    read: '2026-11-01T09:00:00.000Z',
  });
  const passage = nb.addPassage(web, 'Sing, goddess, the wrath');
  nb.addText(a, 'Sing, goddess, the wrath', passage);
  nb.went(a, { what: 'quotation', project: 'p1', name: 'The poem' });
  const b = nb.addSnippet({ made: '2026-11-02T10:00:00.000Z', box });
  nb.addFigure(b, { hash: HASH, name: 'owl.png', extension: 'png' });
  nb.addFile(b, { hash: OTHER, name: 'notes.pdf', extension: 'pdf' });
  const link = nb.addLink(a, b)!;
  nb.setLinkLabel(link, 'seen together');
  return { nb, a, b, box };
}

/** The id of the first figure of a snippet, which is made anew each time. */
function figureId(nb: Notebook, snippet: string): string {
  const piece = nb.snippet(snippet)!.pieces.find((p) => p.kind === 'figure');
  const block = piece && piece.kind === 'figure' ? piece.blocks[0] : null;
  return block?.kind === 'figure' ? (block.id ?? '') : '';
}

describe('the notebook as Org', () => {
  it('is a heading for each box, under it one for each snippet, with its pieces and its links', () => {
    const { nb, a, b } = made();
    const { org, pictures, files } = orgOfNotebook(nb);
    expect(org.split('\n')).toEqual([
      '#+TITLE: Snippets',
      '',
      '* Unsorted',
      '',
      '** On wrath :epic_poetry:Homer:',
      ':PROPERTIES:',
      `:ID:   ${a}`,
      ':MADE: 2026-11-01T10:00:00.000Z',
      ':WENT: quotation · The poem · 2026-11-05T12:00:00Z',
      ':END:',
      '',
      'The first word is wrath.',
      '',
      '#+BEGIN_QUOTE',
      'Sing, goddess, the wrath',
      '#+END_QUOTE',
      '— The Iliad online, https://example.org/iliad',
      '',
      `[[id:${b}][owl.png]] seen together`,
      '',
      '* Reading',
      '',
      '** owl.png',
      ':PROPERTIES:',
      `:ID:   ${b}`,
      ':MADE: 2026-11-02T10:00:00.000Z',
      ':END:',
      '',
      `#+NAME: fig:${figureId(nb, b)}`,
      '#+ATTR_GLAUKOPIS: :width 100 :file-name owl.png',
      `[[file:pictures/${HASH}.png]]`,
      '',
      '[[file:files/notes.pdf][notes.pdf]]',
      '',
      `[[id:${a}][On wrath]] seen together`,
      '',
    ]);
    expect(pictures).toEqual([HASH]);
    expect(files).toEqual([{ hash: OTHER, name: 'notes.pdf' }]);
  });

  it('writes the snippets of a box the newest first, and each thing it became once more under WENT+', () => {
    const { nb, a } = made();
    const later = nb.addSnippet({ name: 'Later', made: '2026-11-03T10:00:00.000Z' });
    nb.went(a, { what: 'text', name: 'Another' });
    const lines = orgOfNotebook(nb).org.split('\n');
    expect(lines.indexOf('** Later')).toBeLessThan(
      lines.indexOf('** On wrath :epic_poetry:Homer:'),
    );
    expect(lines).toContain(`:ID:   ${later}`);
    expect(lines).toContain(':WENT+: text · Another · 2026-11-05T12:00:00Z');
  });

  it('keeps names from reading as Org’s signs, and gives two files of one name two names', () => {
    const nb = new Notebook();
    nb.load(null, []);
    nb.renameBox('first', 'Inbox');
    const n = nb.addSnippet({ name: 'TODO list :x:', made: '2026-11-01T10:00:00.000Z' });
    nb.addFile(n, { hash: HASH, name: 'notes.pdf', extension: 'pdf' });
    nb.addFile(n, { hash: OTHER, name: 'notes.pdf', extension: 'pdf' });
    const m = nb.addSnippet({ made: '2026-11-02T10:00:00.000Z' });
    nb.addFile(m, { hash: 'c'.repeat(64), name: '../../away', extension: '' });
    const { org, files } = orgOfNotebook(nb);
    const lines = org.split('\n');
    expect(lines[2]).toBe('* Inbox');
    expect(lines).toContain('** \\TODO list :x\\:');
    expect(lines).toContain('[[file:files/notes (2).pdf][notes (2).pdf]]');
    expect(files.map((f) => f.name)).toEqual(['.._.._away', 'notes.pdf', 'notes (2).pdf']);
  });

  it('names the source of a passage taken from a reference by its key, where the library knows it', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const n = nb.addSnippet({ name: 'Nagy', made: '2026-11-01T10:00:00.000Z' });
    const source = nb.addSource({ sort: 'reference', reference: 'r1', locator: '73' });
    nb.addText(n, 'The best of the Achaeans', nb.addPassage(source, 'The best of the Achaeans'));
    const words: OrgWords = {
      title: 'Notebook',
      firstBox: 'Unsorted',
      emptySnippet: 'Empty note',
      stack: 'Pile',
      went: (what) => what,
      source: (s: Source | null) => (s?.sort === 'reference' ? `Nagy 1979, ${s.locator}` : '?'),
      key: (reference) => (reference === 'r1' ? 'nagy1979' : null),
    };
    expect(orgOfNotebook(nb, words).org).toContain(
      '#+END_QUOTE\n— Nagy 1979, 73, [cite:@nagy1979]\n',
    );
  });

  it('writes a stack as a heading with its snippets a level under it, its stacks the same way down, in their order, and a snippet of a stack nowhere else', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const a = nb.addSnippet({ name: 'Alpha', made: '2026-11-01T10:00:00.000Z' });
    const b = nb.addSnippet({ name: 'Beta', made: '2026-11-02T10:00:00.000Z' });
    const c = nb.addSnippet({ name: 'Gamma', made: '2026-11-03T10:00:00.000Z' });
    const loose = nb.addSnippet({ name: 'Loose', made: '2026-11-04T10:00:00.000Z' });
    const inner = nb.stack([c])!;
    nb.renameStack(inner, 'Inner');
    const outer = nb.stack([b, a])!;
    nb.renameStack(outer, 'Outer');
    nb.putInStack([inner], outer);
    const heading = (id: string, name: string, made: string, stars: string) => [
      `${stars} ${name}`,
      ':PROPERTIES:',
      `:ID:   ${id}`,
      `:MADE: ${made}`,
      ':END:',
    ];
    const made = '2026-11-05T12:00:00.000Z';
    expect(orgOfNotebook(nb).org.split('\n')).toEqual([
      '#+TITLE: Snippets',
      '',
      '* Unsorted',
      '',
      ...heading(loose, 'Loose', '2026-11-04T10:00:00.000Z', '**'),
      '',
      ...heading(outer, 'Outer', made, '**'),
      '',
      ...heading(b, 'Beta', '2026-11-02T10:00:00.000Z', '***'),
      '',
      ...heading(a, 'Alpha', '2026-11-01T10:00:00.000Z', '***'),
      '',
      ...heading(inner, 'Inner', made, '***'),
      '',
      ...heading(c, 'Gamma', '2026-11-03T10:00:00.000Z', '****'),
      '',
    ]);
  });

  it('writes the stacks of each box under its heading after its snippets, the newest first, and a stack without a name by what a stack is called', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const box = nb.addBox('Reading');
    const [a, b, c] = ['One', 'Two', 'Three'].map((name) =>
      nb.addSnippet({ name, box, made: '2026-11-01T10:00:00.000Z' }),
    );
    const older = nb.stack([a])!;
    vi.setSystemTime(new Date('2026-11-06T12:00:00.000Z'));
    const newer = nb.stack([b])!;
    nb.renameStack(older, 'Old: :tag:');
    const lines = orgOfNotebook(nb).org.split('\n');
    const at = (text: string) => lines.indexOf(text);
    expect(at('* Reading')).toBeGreaterThan(0);
    expect(at('** Three')).toBeGreaterThan(at('* Reading'));
    expect(at('** Stack')).toBeGreaterThan(at('** Three'));
    expect(at('** Old: :tag\\:')).toBeGreaterThan(at('** Stack'));
    // Under its heading and its drawer, a snippet a level down; not at the top as well.
    expect(at('*** Two')).toBe(at('** Stack') + 6);
    expect(at('*** One')).toBe(at('** Old: :tag\\:') + 6);
    expect(lines).not.toContain('** One');
    expect(lines).not.toContain('** Two');
    expect(lines.indexOf(`:ID:   ${newer}`)).toBeLessThan(lines.indexOf(`:ID:   ${older}`));
    expect(lines).toContain(`:ID:   ${c}`);
  });

  it('writes the links of a stack under its drawer, and of a snippet to a stack by the name of the stack', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const a = nb.addSnippet({ name: 'Alpha', made: '2026-11-01T10:00:00.000Z' });
    const b = nb.addSnippet({ name: 'Beta', made: '2026-11-02T10:00:00.000Z' });
    const stack = nb.stack([a])!;
    nb.renameStack(stack, 'Heap');
    const link = nb.addLink(stack, b)!;
    nb.setLinkLabel(link, 'leads to');
    const lines = orgOfNotebook(nb).org.split('\n');
    const head = lines.indexOf('** Heap');
    expect(lines.slice(head, head + 8)).toEqual([
      '** Heap',
      ':PROPERTIES:',
      `:ID:   ${stack}`,
      ':MADE: 2026-11-05T12:00:00.000Z',
      ':END:',
      '',
      `[[id:${b}][Beta]] leads to`,
      '',
    ]);
    expect(lines).toContain(`[[id:${stack}][Heap]] leads to`);
  });

  it('writes an image snippet as its picture with the words read in it under it, and a text snippet as its text, each with its sources under it and nothing of what is known of it', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const web = nb.addSource({
      sort: 'web',
      url: 'https://example.org/kerameikos',
      title: 'The potters’ quarter',
      read: '2026-11-01T09:00:00.000Z',
    });
    const file = nb.addSource({ sort: 'file', name: 'sign.jpg' });
    const sign = nb.addImageSnippet(
      { hash: HASH, extension: 'png', name: 'sign.png', alt: 'A sign' },
      {
        name: 'Sign',
        made: '2026-11-02T10:00:00.000Z',
        sources: [web],
        about: { way: 'image', device: 'Laptop', writer: 'Ada Lovelace' },
      },
    );
    nb.holdFile({ hash: HASH, name: 'sign.png', extension: 'png' }, web);
    nb.setFileText(HASH, 'KERAMEIKOS\nthe potters’ quarter\n\nSecond * paragraph');
    const text = nb.addTextSnippet({
      name: 'On wrath',
      made: '2026-11-01T10:00:00.000Z',
      sources: [file, web],
      about: { way: 'pasted' },
    });
    nb.addText(text, 'The first word is wrath.');
    const words: OrgWords = {
      title: 'Snippets',
      firstBox: 'Unsorted',
      emptySnippet: 'Empty',
      stack: 'Stack',
      went: (what) => what,
      source: (s: Source | null) =>
        s?.sort === 'web' ? s.title : s?.sort === 'file' ? s.name : '?',
      key: () => null,
    };
    const { org, pictures, files } = orgOfNotebook(nb, words);
    const lines = org.split('\n');
    expect(lines.slice(lines.indexOf('** Sign'))).toEqual([
      '** Sign',
      ':PROPERTIES:',
      `:ID:   ${sign}`,
      ':MADE: 2026-11-02T10:00:00.000Z',
      ':END:',
      '',
      `#+NAME: fig:${sign}`,
      '#+ATTR_GLAUKOPIS: :width 100 :alt "A sign" :file-name sign.png',
      `[[file:pictures/${HASH}.png]]`,
      '',
      'KERAMEIKOS \\\\',
      'the potters’ quarter',
      '',
      'Second * paragraph',
      '',
      '— The potters’ quarter, https://example.org/kerameikos',
      '',
      '** On wrath',
      ':PROPERTIES:',
      `:ID:   ${text}`,
      ':MADE: 2026-11-01T10:00:00.000Z',
      ':END:',
      '',
      'The first word is wrath.',
      '',
      '— sign.jpg',
      '— The potters’ quarter, https://example.org/kerameikos',
      '',
    ]);
    expect(pictures).toEqual([HASH]);
    expect(files).toEqual([]);
    // What is known of a snippet stays in Snippets.
    for (const kept of ['Laptop', 'Ada Lovelace', 'pasted', 'ABOUT', 'WAY'])
      expect(org).not.toContain(kept);
  });

  it('writes an image snippet with nothing read in it as its picture alone', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const owl = nb.addImageSnippet(
      { hash: HASH, extension: 'png', name: 'owl.png' },
      { name: 'Owl', made: '2026-11-02T10:00:00.000Z' },
    );
    nb.holdFile({ hash: HASH, name: 'owl.png', extension: 'png' }, null);
    const lines = orgOfNotebook(nb).org.split('\n');
    expect(lines.slice(lines.indexOf('** Owl'))).toEqual([
      '** Owl',
      ':PROPERTIES:',
      `:ID:   ${owl}`,
      ':MADE: 2026-11-02T10:00:00.000Z',
      ':END:',
      '',
      `#+NAME: fig:${owl}`,
      '#+ATTR_GLAUKOPIS: :width 100 :file-name owl.png',
      `[[file:pictures/${HASH}.png]]`,
      '',
    ]);
  });

  it('writes what became of a stack in its drawer, as of a snippet', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const a = nb.addTextSnippet({ name: 'Alpha', made: '2026-11-01T10:00:00.000Z' });
    const stack = nb.stack([a])!;
    nb.renameStack(stack, 'Heap');
    const went = new Y.Array<unknown>();
    went.push([{ what: 'text', name: 'Chapter', when: '2026-11-05T12:00:00Z' }]);
    nb.doc.getMap<Y.Map<unknown>>('stacks').get(stack)!.set('went', went);
    const lines = orgOfNotebook(nb).org.split('\n');
    const head = lines.indexOf('** Heap');
    expect(lines.slice(head, head + 6)).toEqual([
      '** Heap',
      ':PROPERTIES:',
      `:ID:   ${stack}`,
      ':MADE: 2026-11-05T12:00:00.000Z',
      ':WENT: text · Chapter · 2026-11-05T12:00:00Z',
      ':END:',
    ]);
  });

  it('makes a tag what Org’s tags can hold', () => {
    expect(orgTag('epic poetry')).toBe('epic_poetry');
    expect(orgTag('Ὅμηρος')).toBe('Ὅμηρος');
    expect(orgTag('a-b:c@d#e%f')).toBe('a_b_c@d#e%f');
  });

  it('is written a moment after the whole notebook is saved, once for saves close together, and a failure only said in the log', async () => {
    const written: Notebook[] = [];
    let fail = false;
    const persistence: NotebookPersistence = {
      append: async () => {},
      saveState: async () => {},
      readable: async (nb) => {
        if (fail) throw new Error('no room on the disk');
        written.push(nb);
      },
    };
    const nb = new Notebook(persistence);
    nb.load(null, []);
    nb.addSnippet({ name: 'One' });
    await nb.snapshot();
    nb.addSnippet({ name: 'Two' });
    await nb.snapshot();
    await vi.advanceTimersByTimeAsync(10);
    expect(written).toEqual([nb]);
    fail = true;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    nb.addSnippet({ name: 'Three' });
    await nb.snapshot();
    await vi.advanceTimersByTimeAsync(6000);
    expect(warn).toHaveBeenCalledWith(
      'the readable copy of the notebook could not be written',
      expect.any(Error),
    );
    expect(nb.status).not.toBe('error');
    warn.mockRestore();
    // What waits is written at once when the notebook is closed.
    fail = false;
    nb.addSnippet({ name: 'Four' });
    await nb.close();
    expect(written).toHaveLength(2);
  });
});
