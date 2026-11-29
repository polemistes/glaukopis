import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { Notebook } from '$lib/notebook/model/notebook.svelte';
import { treeKeptNowhere } from '$lib/notebook/tree/snippets.svelte';
import { Engine } from './engine';
import { NO_OPTIONS, type SearchOptions } from './matching';
import { readNotebook, searchNotebook, type NotebookFound } from './notebook';

const HASH = 'a'.repeat(64);

const options = (change: Partial<SearchOptions> = {}): SearchOptions => ({
  ...NO_OPTIONS,
  ...change,
});

/** A small notebook: a named snippet, an unnamed one with words taken in, and one holding a file. */
function made() {
  const nb = new Notebook();
  nb.load(null, []);
  const named = nb.addSnippet({ name: 'On wrath', made: '2026-11-01T10:00:00.000Z' });
  nb.addText(named, 'The wrath of Achilles is the first word.\nIt returns at the end.');
  const taken = nb.addSnippet({ made: '2026-11-02T10:00:00.000Z' });
  const passage = nb.addPassage(null, 'Sing, goddess, the wrath');
  nb.addText(taken, 'Sing, goddess, the wrath', passage);
  const filed = nb.addSnippet({ made: '2026-11-03T10:00:00.000Z' });
  nb.addFile(filed, { hash: HASH, name: 'wrath-notes.pdf', extension: 'pdf' });
  return { nb, named, taken, filed };
}

function found(result: ReturnType<typeof searchNotebook>): NotebookFound {
  if (!result || 'error' in result) throw new Error('nothing found');
  return result;
}

describe('the notebook in the search through everything', () => {
  it('finds an image by the words read in it, which the notebook keeps with the file', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const sign = nb.addSnippet({ made: '2026-11-05T10:00:00.000Z' });
    nb.addFigure(sign, { hash: HASH, name: 'sign.png', extension: 'png' });
    nb.holdFile({ hash: HASH, name: 'sign.png', extension: 'png' }, null);
    nb.setFileText(HASH, 'KERAMEIKOS\nthe potters\u2019 quarter');
    const read = readNotebook(Y.encodeStateAsUpdate(nb.doc), []);
    const result = found(searchNotebook(read, 'kerameikos', options()));
    expect(result.count).toBe(1);
    expect(result.found[0].snippet).toBe(sign);
    // Nothing read, nothing found there.
    expect(found(searchNotebook(read, 'agora', options())).count).toBe(0);
  });

  it('finds an image snippet by its name and the words read in it, and says that what it found is in an image', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const sign = nb.addImageSnippet(
      { hash: HASH, name: 'sign.png', extension: 'png' },
      { name: 'Sign at the Kerameikos', made: '2026-11-05T10:00:00.000Z' },
    );
    nb.holdFile({ hash: HASH, name: 'sign.png', extension: 'png' }, null);
    nb.setFileText(HASH, 'KERAMEIKOS\nthe potters\u2019 quarter');
    const plain = nb.addTextSnippet({
      name: 'Notes on the Kerameikos',
      made: '2026-11-04T10:00:00.000Z',
    });
    nb.addText(plain, 'The quarter of the potters.');
    const read = readNotebook(Y.encodeStateAsUpdate(nb.doc), []);
    expect(read.snippets.map((n) => [n.id, n.kind, n.called])).toEqual([
      [sign, 'image', 'Sign at the Kerameikos'],
      [plain, 'text', 'Notes on the Kerameikos'],
    ]);
    // By its name, and by what was read in it, one hit for each place.
    const result = found(searchNotebook(read, 'kerameikos', options()));
    expect(result.found.map((f) => [f.snippet, f.kind, f.part, f.text])).toEqual([
      [sign, 'image', 'name', 'Kerameikos'],
      [sign, 'image', 'text', 'KERAMEIKOS'],
      [plain, 'text', 'name', 'Kerameikos'],
    ]);
    const words = found(searchNotebook(read, 'potters', options()));
    expect(words.found.map((f) => [f.snippet, f.kind, f.before, f.after])).toEqual([
      [sign, 'image', 'the ', '\u2019 quarter'],
      [plain, 'text', 'The quarter of the ', '.'],
    ]);
    // Nothing read, and the name says nothing of it: not found.
    expect(found(searchNotebook(read, 'agora', options())).count).toBe(0);
  });

  it('calls an image snippet that has lost its name by the name of its image', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const owl = nb.addImageSnippet({ hash: HASH, name: 'owl.png', extension: 'png' });
    nb.setName(owl, '');
    const read = readNotebook(Y.encodeStateAsUpdate(nb.doc), []);
    expect(read.snippets[0]).toMatchObject({ id: owl, kind: 'image', called: 'owl.png' });
  });

  it('reads the notebook as the disk keeps it: each snippet with how it is called, the newest first', () => {
    const { nb, named, taken, filed } = made();
    const read = readNotebook(Y.encodeStateAsUpdate(nb.doc), []);
    expect(read.unapplied).toBe(0);
    expect(read.snippets.map((n) => n.id)).toEqual([filed, taken, named]);
    // A snippet of no name and no words is called by the file it holds.
    expect(read.snippets.map((n) => n.called)).toEqual([
      'wrath-notes.pdf',
      'Sing, goddess, the wrath',
      'On wrath',
    ]);
    // A snippet that holds nothing to read is called nothing: the list says it is untitled.
    nb.addSnippet({ made: '2026-11-04T10:00:00.000Z' });
    expect(readNotebook(Y.encodeStateAsUpdate(nb.doc), []).snippets[0].called).toBe('');
  });

  it('finds in the name and the text of each snippet, paragraph by paragraph, with the words around', () => {
    const { nb, named, taken, filed } = made();
    const read = readNotebook(Y.encodeStateAsUpdate(nb.doc), []);
    const result = found(searchNotebook(read, 'wrath', options()));
    expect(result.count).toBe(4);
    expect(result.found.map((f) => [f.snippet, f.part, f.passage])).toEqual([
      [filed, 'text', 0],
      [taken, 'text', 0],
      [named, 'name', 0],
      [named, 'text', 0],
    ]);
    const [, inTaken, inName, inText] = result.found;
    expect(inTaken).toMatchObject({
      called: 'Sing, goddess, the wrath',
      before: 'Sing, goddess, the ',
      text: 'wrath',
      after: '',
    });
    expect(inName).toMatchObject({ called: 'On wrath', before: 'On ', text: 'wrath' });
    expect(inText).toMatchObject({
      before: 'The ',
      text: 'wrath',
      after: ' of Achilles is the first word.',
    });
    // The second paragraph of a snippet is its own passage.
    expect(found(searchNotebook(read, 'returns', options())).found[0]).toMatchObject({
      snippet: named,
      passage: 1,
      start: 3,
      end: 10,
    });
  });

  it('searches with the options of the texts: case, whole words, and across paragraphs', () => {
    const { nb } = made();
    const read = readNotebook(Y.encodeStateAsUpdate(nb.doc), []);
    expect(found(searchNotebook(read, 'Wrath', options({ caseSensitive: true }))).count).toBe(0);
    expect(found(searchNotebook(read, 'wrat', options({ wholeWords: true }))).count).toBe(0);
    const across = found(searchNotebook(read, 'word.\\pIt', options({ regex: true })));
    expect(across.count).toBe(1);
    expect(searchNotebook(read, '(', options({ regex: true }))).toMatchObject({
      error: expect.any(String),
    });
    expect(searchNotebook(read, '', options())).toBeNull();
  });

  it('keeps so many of what was found, and counts the rest', () => {
    const { nb } = made();
    const read = readNotebook(Y.encodeStateAsUpdate(nb.doc), []);
    const result = found(searchNotebook(read, 'wrath', options(), 2));
    expect(result.count).toBe(4);
    expect(result.found).toHaveLength(2);
  });

  it('says how many of the changes given could not be applied, and reads the rest', () => {
    const { nb } = made();
    const read = readNotebook(Y.encodeStateAsUpdate(nb.doc), [new Uint8Array([1, 2, 3])]);
    expect(read.unapplied).toBe(1);
    expect(read.snippets).toHaveLength(3);
  });

  it('is read and searched by the engine, and read anew when it is given anew', async () => {
    const { nb, named } = made();
    const engine = new Engine();
    expect(await engine.searchNotebook('wrath', options())).toBeNull();
    expect(await engine.readNotebook(Y.encodeStateAsUpdate(nb.doc), [])).toBe(0);
    expect(await engine.searchNotebook('wrath', options())).toMatchObject({ count: 4 });
    nb.addText(named, 'More wrath.');
    await engine.readNotebook(Y.encodeStateAsUpdate(nb.doc), []);
    expect(await engine.searchNotebook('wrath', options())).toMatchObject({ count: 5 });
    engine.close();
  });
});

describe('the tree of Snippets in the search through everything', () => {
  it('finds what lies under a box with nothing under it, a text by its words and an image by what was read in it', () => {
    const tree = treeKeptNowhere();
    const ids = tree.transact(() => {
      const stack = tree.addStack({ name: 'Wrath' });
      const text = tree.addTextSnippet({ name: 'On wrath', made: '2026-11-01T10:00:00.000Z' });
      tree.addText(text, 'The wrath of Achilles is the first word.');
      const image = tree.addImageSnippet(
        { hash: HASH, extension: 'png', name: 'sign.png' },
        { name: 'A sign', made: '2026-11-02T10:00:00.000Z' },
      );
      tree.holdFile({ hash: HASH, name: 'sign.png', extension: 'png', text: 'Wrath ahead' }, null);
      tree.layInStack(stack, [text, image]);
      return { stack, text, image };
    });
    const read = readNotebook(Y.encodeStateAsUpdate(tree.doc), []);
    expect(read.snippets.map((s) => s.id)).toEqual([ids.image, ids.text]);
    const result = found(searchNotebook(read, 'wrath', options()));
    expect(new Set(result.found.map((f) => f.snippet))).toEqual(new Set([ids.text, ids.image]));
    expect(result.found.find((f) => f.snippet === ids.image)).toMatchObject({
      kind: 'image',
      called: 'A sign',
    });
  });
});
