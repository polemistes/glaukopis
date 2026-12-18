import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { Notebook } from './notebook.svelte';

const HASH = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);

/** A notebook read again from what another holds, as a window reads it from disk. */
function readAgain(nb: Notebook): Notebook {
  const again = new Notebook();
  again.load(Y.encodeStateAsUpdate(nb.doc), []);
  return again;
}

describe('looked at, or not', () => {
  it('counts a snippet as looked at where nothing is said, as every snippet made before was', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    expect(nb.snippet(id)!.seen).toBe(true);
    expect(nb.ySnippets.get(id)!.has('seen')).toBe(false);
  });

  it('makes a snippet taken in not looked at, until it is looked at', () => {
    const nb = new Notebook();
    const id = nb.addSnippet({ seen: false });
    expect(nb.snippet(id)!.seen).toBe(false);
    expect(readAgain(nb).snippet(id)!.seen).toBe(false);
    nb.lookedAt(id);
    expect(nb.snippet(id)!.seen).toBe(true);
    expect(readAgain(nb).snippet(id)!.seen).toBe(true);
  });

  it('keeps that a snippet was looked at outside undo', () => {
    const nb = new Notebook();
    nb.checkpoint();
    const id = nb.addSnippet({ seen: false });
    nb.checkpoint();
    nb.addText(id, 'Words');
    nb.checkpoint();
    nb.lookedAt(id);
    expect(nb.canUndo).toBe(true);
    nb.undo();
    // What was written is undone; that the snippet was looked at is not.
    expect(nb.snippet(id)!.words).not.toContain('words');
    expect(nb.snippet(id)!.seen).toBe(true);
  });

  it('does nothing to a snippet looked at already, or not there', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    const before = nb.revision;
    nb.lookedAt(id);
    nb.lookedAt('gone');
    expect(nb.revision).toBe(before);
  });
});

describe('words read from images', () => {
  function pictured(nb: Notebook, hash = HASH): string {
    const id = nb.addSnippet();
    nb.addFigure(id, { hash, name: 'sign.png', extension: 'png' });
    return id;
  }

  it('keeps what was read with the record of the file, and finds the snippet by it', () => {
    const nb = new Notebook();
    const id = pictured(nb);
    expect(nb.find('Pnyx')).toEqual([]);
    nb.setFileText(HASH, 'To the Pnyx\nAgora');
    expect(nb.files.get(HASH)!.text).toBe('To the Pnyx\nAgora');
    expect(nb.find('pnyx').map((n) => n.id)).toEqual([id]);
    expect(nb.find('agora pnyx').map((n) => n.id)).toEqual([id]);
    expect(
      readAgain(nb)
        .find('pnyx')
        .map((n) => n.id),
    ).toEqual([id]);
  });

  it('replaces what was read before when read again', () => {
    const nb = new Notebook();
    const id = pictured(nb);
    nb.setFileText(HASH, 'Agora');
    nb.setFileText(HASH, 'Kerameikos');
    expect(nb.find('agora')).toEqual([]);
    expect(nb.find('kerameikos').map((n) => n.id)).toEqual([id]);
  });

  it('does not put what was read into the text of the snippet', () => {
    const nb = new Notebook();
    const id = pictured(nb);
    nb.setFileText(HASH, 'Agora');
    expect(nb.fragment(id)!.toString()).not.toContain('Agora');
    expect(nb.snippet(id)!.begins).toBe('');
  });

  it('finds every snippet that holds the image, and none that does not', () => {
    const nb = new Notebook();
    const one = pictured(nb);
    const two = pictured(nb);
    const other = pictured(nb, OTHER);
    nb.setFileText(HASH, 'Stoa');
    const found = nb.find('stoa').map((n) => n.id);
    expect(found.sort()).toEqual([one, two].sort());
    expect(found).not.toContain(other);
  });

  it('keeps what was read outside undo, and when the file is held again', () => {
    const nb = new Notebook();
    pictured(nb);
    nb.checkpoint();
    nb.setFileText(HASH, 'Stoa');
    expect(nb.canUndo).toBe(true); // the figure added before
    nb.holdFile({ hash: HASH, name: 'sign.png', extension: 'png' }, null);
    expect(nb.files.get(HASH)!.text).toBe('Stoa');
    nb.setFileSource(HASH, nb.addSource({ sort: 'words', words: 'A walk' }));
    expect(nb.files.get(HASH)!.text).toBe('Stoa');
  });

  it('keeps that nothing was read, apart from not being read', () => {
    const nb = new Notebook();
    pictured(nb);
    expect(nb.files.get(HASH)!.text).toBeUndefined();
    nb.setFileText(HASH, '');
    expect(nb.files.get(HASH)!.text).toBe('');
  });
});

describe('another image shown in an image snippet', () => {
  it('shows the copy made of its image, held with the source and the words read of it, in one step of undo', () => {
    const nb = new Notebook();
    nb.holdFile({ hash: HASH, name: 'harbour.jpg', extension: 'jpg' }, 'src-1');
    nb.setFileText(HASH, 'Harbour');
    const id = nb.addImageSnippet({
      hash: HASH,
      extension: 'jpg',
      name: 'harbour.jpg',
      alt: 'A harbour',
    });
    nb.checkpoint();
    nb.setImage(id, { hash: OTHER, extension: 'jpg', name: 'harbour (without metadata).jpg' });
    expect(nb.snippet(id)!.image).toEqual({
      hash: OTHER,
      extension: 'jpg',
      name: 'harbour (without metadata).jpg',
      alt: 'A harbour',
    });
    const held = nb.files.get(OTHER)!;
    expect([held.source, held.madeFrom, held.text]).toEqual(['src-1', HASH, 'Harbour']);
    expect(nb.find('harbour').map((n) => n.id)).toEqual([id]);
    nb.undoManager.undo();
    expect(nb.snippet(id)!.image!.hash).toBe(HASH);
  });

  it('carries no words to an image that was edited, which is another image than the one they were read in', () => {
    const nb = new Notebook();
    nb.holdFile({ hash: HASH, name: 'harbour.jpg', extension: 'jpg' }, 'src-1');
    nb.setFileText(HASH, 'Harbour');
    const id = nb.addImageSnippet({ hash: HASH, extension: 'jpg', name: 'harbour.jpg' });
    nb.checkpoint();
    nb.setImage(id, { hash: OTHER, extension: 'png', name: 'harbour.png' }, { words: false });
    expect(nb.snippet(id)!.image!.hash).toBe(OTHER);
    const held = nb.files.get(OTHER)!;
    // It is held with the source and as made from the first, but has not been read.
    expect([held.source, held.madeFrom, held.text]).toEqual(['src-1', HASH, undefined]);
    // The first stays held, with what was read in it.
    expect(nb.files.get(HASH)!.text).toBe('Harbour');
    nb.undoManager.undo();
    expect(nb.snippet(id)!.image!.hash).toBe(HASH);
    expect(nb.files.get(HASH)!.text).toBe('Harbour');
  });

  it('changes nothing of a text snippet', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    nb.setImage(id, { hash: OTHER, extension: 'jpg', name: 'harbour.jpg' });
    expect(nb.snippet(id)!.image).toBeNull();
    expect(nb.files.has(OTHER)).toBe(false);
  });
});
