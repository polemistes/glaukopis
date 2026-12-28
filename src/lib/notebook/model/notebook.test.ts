import { yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { bodySchema } from '$lib/project/model/schema';
import { Notebook } from './notebook.svelte';

const HASH = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);

/** Two copies of one notebook, that see each other's changes when they are passed. */
function two() {
  const a = new Notebook();
  const b = new Notebook();
  b.load(Y.encodeStateAsUpdate(a.doc), []);
  const sync = () => {
    Y.applyUpdate(b.doc, Y.encodeStateAsUpdate(a.doc, Y.encodeStateVector(b.doc)), 'remote');
    Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc, Y.encodeStateVector(a.doc)), 'remote');
  };
  return { a, b, sync };
}

/** The text of a snippet as the editor reads it, checked against the schema. */
function asEditorReads(nb: Notebook, id: string) {
  const node = yXmlFragmentToProseMirrorRootNode(nb.fragment(id)!, bodySchema);
  node.check();
  return node;
}

describe('the snippets of the notebook', () => {
  it('a snippet is read again when it changes, and only it', () => {
    const nb = new Notebook();
    const a = nb.addSnippet();
    const b = nb.addSnippet();
    nb.addText(a, 'One');
    const before = nb.snippet(b);
    const beforeA = nb.snippet(a);
    nb.addText(a, 'Two');
    expect(nb.snippet(b)).toBe(before);
    expect(nb.snippet(a)).not.toBe(beforeA);
    expect(nb.snippet(a)!.words).toContain('two');
  });

  it('what is put in without an editor is what the editor reads', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    const passage = nb.addPassage(null, 'Sing, goddess');
    nb.addText(id, 'Sing, goddess', passage);
    nb.addFigure(id, { hash: HASH, name: 'owl.png', extension: 'png', width: 400, alt: 'An owl' });
    nb.addFile(id, { hash: OTHER, name: 'letter.pdf', extension: 'pdf' });
    const node = asEditorReads(nb, id);
    expect(node.childCount).toBe(3);
    const [p, figure, file] = [node.child(0), node.child(1), node.child(2)];
    expect(p.textContent).toBe('Sing, goddess');
    expect(p.firstChild!.marks.map((m) => [m.type.name, m.attrs.passage])).toEqual([
      ['taken', passage],
    ]);
    expect(figure.type.name).toBe('figure');
    expect(figure.attrs).toMatchObject({
      file: HASH,
      extension: 'png',
      name: 'owl.png',
      alt: 'An owl',
    });
    expect(figure.attrs.width).toBeGreaterThan(0);
    expect(figure.attrs.id).not.toBe('');
    expect(file.type.name).toBe('file');
    expect(file.attrs).toEqual({ hash: OTHER, name: 'letter.pdf', extension: 'pdf' });

    const record = nb.snippet(id)!;
    expect(record.pieces.map((x) => x.kind)).toEqual(['passage', 'figure', 'file']);
    expect(record.holds).toEqual({
      own: false,
      passages: true,
      pictures: true,
      files: true,
      links: false,
    });
    expect(record.picture).toEqual({ hash: HASH, extension: 'png' });
  });

  it('two copies see each other’s changes', () => {
    const { a, b, sync } = two();
    const id = a.addSnippet({ name: 'From a' });
    a.addText(id, 'Words of a');
    sync();
    expect(b.snippet(id)!.name).toBe('From a');
    expect(b.snippet(id)!.words).toContain('words of a');
    const source = b.addSource({ sort: 'words', words: 'A broadcast' });
    b.setName(id, 'From b');
    sync();
    expect(a.snippet(id)!.name).toBe('From b');
    expect(a.sources.get(source)).toMatchObject({ sort: 'words', words: 'A broadcast' });
  });
});

describe('sources, passages and files', () => {
  it('the same source again is the one that is there', () => {
    const nb = new Notebook();
    const web = nb.addSource({ sort: 'web', url: 'https://a.org/x', title: 'X', read: 'now' });
    expect(nb.addSource({ sort: 'web', url: 'https://a.org/x', title: '', read: 'later' })).toBe(
      web,
    );
    expect(nb.addSource({ sort: 'web', url: 'https://a.org/y', title: '', read: '' })).not.toBe(
      web,
    );
    const ref = nb.addSource({ sort: 'reference', reference: 'R1', locator: '45', label: 'page' });
    expect(nb.addSource({ sort: 'reference', reference: 'R1', locator: '45', label: 'page' })).toBe(
      ref,
    );
    expect(nb.addSource({ sort: 'reference', reference: 'R1', locator: '46' })).not.toBe(ref);
    const words = nb.addSource({ sort: 'words', words: 'NRK, 3 May' });
    expect(nb.addSource({ sort: 'words', words: ' NRK, 3 May ' })).toBe(words);
    const file = nb.addSource({ sort: 'file', name: 'a.jpg', time: '2026-01-01T00:00:00Z' });
    expect(nb.addSource({ sort: 'file', name: 'a.jpg', time: '2026-01-01T00:00:00Z' })).toBe(file);
    expect(nb.addSource({ sort: 'file', name: 'a.jpg', time: '2026-01-02T00:00:00Z' })).not.toBe(
      file,
    );
  });

  it('a file a snippet holds that the notebook does not know is entered', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    nb.holdFile({ hash: HASH, name: 'owl.png', extension: 'png' }, null);
    nb.addFigure(id, { hash: HASH, name: 'owl.png', extension: 'png' });
    // An image of the library dropped into a snippet.
    nb.addFigure(id, { hash: OTHER, name: 'lib.png', extension: 'png' });
    expect(nb.files.get(OTHER)).toMatchObject({ name: 'lib.png', source: null });
  });

  it('what became of a piece is recorded', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    nb.went(id, { what: 'quotation', project: 'P', name: 'Wrath', element: 'E' });
    expect(nb.snippet(id)!.went).toEqual([
      expect.objectContaining({ what: 'quotation', project: 'P', name: 'Wrath', element: 'E' }),
    ]);
  });
});
