import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { formOf } from '$lib/project/model/form';
import { Notebook, SNIPPETS_FORM } from './notebook.svelte';

const HASH = 'a'.repeat(64);
const PDF = 'b'.repeat(64);
const MADE = new Date(2026, 10, 24, 14, 32, 7).toISOString();
const OWL = { hash: HASH, name: 'owl.jpg', extension: 'jpg' };

function fresh(): Notebook {
  const nb = new Notebook();
  nb.load(null, []);
  return nb;
}

describe('a snippet of the new shape', () => {
  it('is a text that says its kind, its sources, what is known of it and its first reading', () => {
    const nb = fresh();
    const page = nb.addSource({ sort: 'web', url: 'https://example.org/a', title: 'A', read: '' });
    const id = nb.addTextSnippet({
      made: MADE,
      sources: [page, page, ''],
      first: 'As it read.',
      about: { way: 'selection', device: 'Desk', writer: 'Ada Lovelace' },
    });
    nb.addText(id, 'As it reads now.');
    const s = nb.snippet(id)!;
    expect(s.kind).toBe('text');
    expect(s.name).toBe('2026-11-24 14:32:07');
    expect(s.sources).toEqual([page]);
    expect(s.first).toBe('As it read.');
    expect(s.about).toEqual({ way: 'selection', device: 'Desk', writer: 'Ada Lovelace' });
    expect(s.image).toBeNull();
    expect(s.pieces.map((p) => p.kind)).toEqual(['own']);
    expect(s.words).toContain('as it reads now.');
    const n = nb.ySnippets.get(id)!;
    expect(n.get('kind')).toBe('text');
    expect(n.get('sources')).toEqual([page]);
    expect(nb.fragment(id)).toBeInstanceOf(Y.XmlFragment);
  });

  it('is an image of the store with one figure for a piece, and no text', () => {
    const nb = fresh();
    const file = nb.addSource({ sort: 'file', name: 'owl.jpg' });
    nb.holdFile(OWL, file);
    const id = nb.addImageSnippet(
      { ...OWL, alt: 'An owl' },
      { made: MADE, sources: [file], about: { way: 'camera', caption: 'Athene noctua' } },
    );
    nb.setFileText(HASH, 'Words read in the owl');
    const s = nb.snippet(id)!;
    expect(s.kind).toBe('image');
    expect(s.image).toEqual({ ...OWL, alt: 'An owl' });
    expect(s.picture).toEqual({ hash: HASH, extension: 'jpg' });
    expect(s.holds.pictures).toBe(true);
    expect(s.pieces).toHaveLength(1);
    expect(s.pieces[0]).toMatchObject({ kind: 'figure', hash: HASH, name: 'owl.jpg' });
    expect(s.sources).toEqual([file]);
    expect(s.about).toEqual({ way: 'camera', caption: 'Athene noctua' });
    expect(s.words).toContain('words read in the owl');
    expect(nb.fragment(id)).toBeNull();
    expect(nb.ySnippets.get(id)!.has('body')).toBe(false);
    expect(nb.summary().files).toEqual([HASH]);
  });

  it('keeps what a photograph says of its camera, its size and which way it was held, and nothing that is none of them', () => {
    const nb = fresh();
    const id = nb.addImageSnippet(OWL, {
      about: {
        way: 'file',
        camera: { make: 'Samsung', model: 'SM-S908B' },
        pixels: { width: 4000, height: 3000 },
        turned: 6,
      },
    });
    expect(nb.snippet(id)!.about).toEqual({
      way: 'file',
      camera: { make: 'Samsung', model: 'SM-S908B' },
      pixels: { width: 4000, height: 3000 },
      turned: 6,
    });
    const odd = nb.addImageSnippet(OWL, {
      about: {
        way: 'file',
        camera: {},
        pixels: { width: 0, height: 3 },
        turned: 9,
      },
    });
    expect(nb.snippet(odd)!.about).toEqual({ way: 'file' });
  });

  it('enters an image it shows that the notebook does not know of', () => {
    const nb = fresh();
    nb.addImageSnippet(OWL);
    expect(nb.files.get(HASH)).toMatchObject({ name: 'owl.jpg', source: null });
  });

  it('keeps its sources, not those of what it holds, when a file it shows is given another', () => {
    const nb = fresh();
    nb.holdFile(OWL, null);
    const id = nb.addImageSnippet(OWL);
    const other = nb.addSource({ sort: 'words', words: 'A museum' });
    nb.setFileSource(HASH, other);
    expect(nb.snippet(id)!.sources).toEqual([]);
  });

  it('raises the form of the document to that of Snippets before it is made', () => {
    const nb = fresh();
    expect(formOf(nb.doc)).toBe(1);
    nb.addSnippet();
    expect(formOf(nb.doc)).toBe(1);
    nb.addTextSnippet();
    expect(formOf(nb.doc)).toBe(SNIPPETS_FORM);
  });

  it('is always named: by the setting and the time, numbered within one second, or as given', () => {
    const nb = fresh();
    const a = nb.addTextSnippet({ made: MADE });
    const b = nb.addImageSnippet(OWL, { made: MADE });
    const c = nb.addTextSnippet({ made: MADE, name: '  Given  ' });
    expect(nb.snippet(a)!.name).toBe('2026-11-24 14:32:07');
    expect(nb.snippet(b)!.name).toBe('2026-11-24 14:32:07 2');
    expect(nb.snippet(c)!.name).toBe('Given');
    nb.setPrefix('  Phone ');
    expect(nb.prefix).toBe('Phone');
    const d = nb.addTextSnippet({ made: MADE });
    expect(nb.snippet(d)!.name).toBe('Phone 2026-11-24 14:32:07');
    expect(nb.snippet(nb.addTextSnippet({ made: MADE, prefix: '' }))!.name).toBe(
      '2026-11-24 14:32:07 3',
    );
    // A name gone is free again; a stack's name is had as a snippet's is.
    nb.deleteSnippets([b]);
    expect(nb.newName(MADE, '')).toBe('2026-11-24 14:32:07 2');
    const stack = nb.stack([a])!;
    nb.renameStack(stack, '2026-11-24 14:32:07 2');
    expect(nb.newName(MADE, '')).toBe('2026-11-24 14:32:07 4');
  });

  it('is numbered when two are made in one change', () => {
    const nb = fresh();
    const [a, b] = nb.transact(() => [
      nb.addTextSnippet({ made: MADE }),
      nb.addTextSnippet({ made: MADE }),
    ]);
    expect(nb.snippet(a)!.name).toBe('2026-11-24 14:32:07');
    expect(nb.snippet(b)!.name).toBe('2026-11-24 14:32:07 2');
  });

  it('is undone as one step, the form staying as it was said', () => {
    const nb = fresh();
    const id = nb.addTextSnippet();
    nb.undo();
    expect(nb.snippet(id)).toBeUndefined();
    expect(formOf(nb.doc)).toBe(SNIPPETS_FORM);
  });
});

describe('the settings of Snippets in the document', () => {
  it('says what names begin with on every device, and nothing for none', () => {
    const a = fresh();
    a.setPrefix('Book');
    const b = new Notebook();
    b.load(Y.encodeStateAsUpdate(a.doc), []);
    expect(b.prefix).toBe('Book');
    b.setPrefix('');
    Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc));
    expect(a.prefix).toBe('');
    expect(a.ySettings.has('prefix')).toBe(false);
    // Not undone with the snippets.
    expect(a.canUndo).toBe(false);
  });
});

describe('the files waiting to be put in Files', () => {
  it('are read as a list, held while they wait, and taken off one by one', () => {
    const nb = fresh();
    nb.doc.transact(() => {
      nb.yToFiles.set(PDF, { name: 'thesis', extension: 'pdf', source: 's1' });
      nb.yToFiles.set(HASH, { name: 'Notes', extension: 'odt' });
    });
    expect(nb.toFiles).toEqual([
      { hash: HASH, name: 'Notes', extension: 'odt', source: null },
      { hash: PDF, name: 'thesis', extension: 'pdf', source: 's1' },
    ]);
    expect(nb.summary().files).toEqual([HASH, PDF]);
    nb.toFilesDone(PDF);
    expect(nb.toFiles.map((f) => f.hash)).toEqual([HASH]);
    expect(nb.summary().files).toEqual([HASH]);
    expect(nb.canUndo).toBe(false);
    const again = new Notebook();
    again.load(Y.encodeStateAsUpdate(nb.doc), []);
    expect(again.toFiles.map((f) => f.hash)).toEqual([HASH]);
  });
});

describe('a stack', () => {
  it('reads what became of it', () => {
    const nb = fresh();
    const stack = nb.stack([nb.addTextSnippet()])!;
    expect(nb.stacks.get(stack)!.went).toEqual([]);
    nb.doc.transact(() => {
      const list = new Y.Array<unknown>();
      list.push([{ what: 'text', project: 'p', when: '2026-11-24T10:00:00Z' }]);
      nb.yStacks.get(stack)!.set('went', list);
    });
    expect(nb.stacks.get(stack)!.went).toEqual([
      { what: 'text', project: 'p', when: '2026-11-24T10:00:00Z' },
    ]);
  });
});
