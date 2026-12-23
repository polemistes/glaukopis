import { EditorState, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { ySyncPlugin, yUndoPlugin, yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { NotebookSummary } from '$lib/api/notebook';
import { bodySchema } from '$lib/project/model/schema';
import { Notebook, type NotebookPersistence } from './notebook.svelte';

const HASH = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);
const THIRD = 'c'.repeat(64);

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

let views: EditorView[] = [];

/** An editor bound to the text of a snippet, as the page of the notebook binds one. */
function editor(nb: Notebook, id: string): EditorView {
  const place = document.body.appendChild(document.createElement('div'));
  const view = new EditorView(place, {
    state: EditorState.create({
      schema: bodySchema,
      plugins: [ySyncPlugin(nb.fragment(id)!), yUndoPlugin({ undoManager: nb.undoManager })],
    }),
  });
  views.push(view);
  return view;
}

afterEach(() => {
  for (const v of views) v.destroy();
  views = [];
  document.body.innerHTML = '';
});

describe('the snippets of the notebook', () => {
  it('a snippet is made, named, found and deleted', () => {
    const nb = new Notebook();
    const first = nb.addSnippet({ made: '2026-11-14T10:00:00Z' });
    const second = nb.addSnippet({ name: 'Owls', made: '2026-11-15T10:00:00Z' });
    expect(nb.list.map((n) => n.id)).toEqual([second, first]);
    expect(nb.snippet(second)!.name).toBe('Owls');
    // It begins with one empty paragraph to write in.
    const node = asEditorReads(nb, first);
    expect(node.childCount).toBe(1);
    expect(node.firstChild!.type.name).toBe('paragraph');
    expect(nb.snippet(first)!.pieces).toEqual([]);

    nb.addText(first, 'Athena is grey-eyed.\n\nShe has an owl.');
    expect(nb.find('owl').map((n) => n.id)).toEqual([second, first]);
    expect(nb.find('GREY owl').map((n) => n.id)).toEqual([first]);
    expect(nb.find('').length).toBe(2);
    expect(nb.snippet(first)!.begins).toBe('Athena is grey-eyed. She has an owl.');
    // The empty paragraph it began with is gone: the words are all it holds.
    expect(asEditorReads(nb, first).childCount).toBe(2);

    nb.setName(first, '  Athena ');
    expect(nb.snippet(first)!.name).toBe('Athena');
    nb.setName(first, '');
    expect(nb.snippet(first)!.name).toBe('');
    nb.deleteSnippets([second]);
    expect(nb.list.map((n) => n.id)).toEqual([first]);
  });

  it('a snippet added is undone as one step', async () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    expect(nb.canUndo).toBe(true);
    nb.undo();
    expect(nb.snippet(id)).toBeUndefined();
    nb.redo();
    expect(nb.snippet(id)).toBeDefined();
  });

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
      numbered: null,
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

  it('what the editor writes is read', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    const view = editor(nb, id);
    view.dispatch(view.state.tr.insertText('Written in the editor', 1));
    expect(nb.snippet(id)!.begins).toBe('Written in the editor');
    expect(nb.snippet(id)!.holds.own).toBe(true);
    const passage = nb.addPassage(null, 'taken');
    const mark = bodySchema.marks.taken.create({ passage });
    const end = view.state.doc.content.size - 1;
    view.dispatch(view.state.tr.insert(end, bodySchema.text(' taken', [mark])));
    expect(nb.snippet(id)!.holds.passages).toBe(true);
    expect(nb.readsNow(id, passage)).toBe(' taken');
    // What the editor reads is what it wrote.
    expect(asEditorReads(nb, id).textContent).toBe('Written in the editor taken');
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 1)));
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

  it('a source is changed, made a reference, and removed only where nothing uses it', () => {
    const nb = new Notebook();
    const web = nb.addSource({ sort: 'web', url: 'https://a.org', title: '', read: 'now' });
    nb.changeSource(web, { title: 'A page' });
    expect(nb.sources.get(web)).toMatchObject({ sort: 'web', title: 'A page' });
    nb.madeReference(web, 'R9');
    expect(nb.sources.get(web)!.reference).toBe('R9');
    const passage = nb.addPassage(web, 'words');
    expect(nb.usesOf(web)).toEqual({ passages: [passage], files: [], snippets: [] });
    expect(nb.removeSource(web)).toBe(false);
    nb.setPassageSource(passage, null);
    expect(nb.removeSource(web)).toBe(true);
    expect(nb.sources.has(web)).toBe(false);
  });

  it('a snippet says its sources in the order met, and none where something has none', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    const web = nb.addSource({ sort: 'web', url: 'https://a.org', title: '', read: 'now' });
    const p1 = nb.addPassage(web, 'one');
    const p2 = nb.addPassage(null, 'two');
    nb.addText(id, 'one', p1);
    nb.addText(id, 'two', p2);
    nb.holdFile({ hash: HASH, name: 'owl.png', extension: 'png' }, web);
    nb.addFigure(id, { hash: HASH, name: 'owl.png', extension: 'png' });
    expect(nb.snippet(id)!.sources).toEqual([web, null]);
    expect(nb.snippetsOf(web)).toEqual([id]);
    expect(nb.snippetsFrom('R1')).toEqual([]);
    // A passage given its source: the snippet says it, its text not read again.
    const ref = nb.addSource({ sort: 'reference', reference: 'R1' });
    const pieces = nb.snippet(id)!.pieces;
    nb.setPassageSource(p2, ref);
    expect(nb.snippet(id)!.sources).toEqual([web, ref]);
    expect(nb.snippet(id)!.pieces).toBe(pieces);
    expect(nb.snippetsFrom('R1')).toEqual([id]);
    // And a page made a reference.
    nb.madeReference(web, 'R2');
    expect(nb.snippetsFrom('R2')).toEqual([id]);
  });

  it('a file a snippet holds that the notebook does not know is entered and told', () => {
    const hold = vi.fn();
    const nb = new Notebook(null, { hold });
    const id = nb.addSnippet();
    nb.holdFile({ hash: HASH, name: 'owl.png', extension: 'png' }, null);
    nb.addFigure(id, { hash: HASH, name: 'owl.png', extension: 'png' });
    expect(hold).not.toHaveBeenCalled();
    // An image of the library dropped into a snippet.
    nb.addFigure(id, { hash: OTHER, name: 'lib.png', extension: 'png' });
    expect(hold).toHaveBeenCalledWith([OTHER]);
    expect(nb.files.get(OTHER)).toMatchObject({ name: 'lib.png', source: null });
    // Undone, the figure goes and the file stays known.
    nb.undo();
    expect(nb.files.has(OTHER)).toBe(true);
  });

  it('the summary says the files the snippets hold, with what a copy was made from', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    nb.holdFile({ hash: HASH, name: 'owl.png', extension: 'png', madeFrom: THIRD }, null);
    nb.addFigure(id, { hash: HASH, name: 'owl.png', extension: 'png' });
    nb.addFile(id, { hash: OTHER, name: 'a.pdf', extension: 'pdf' });
    nb.addSnippet();
    expect(nb.summary()).toEqual({ notes: 2, files: [HASH, OTHER, THIRD].sort() });
  });

  it('a passage made one’s own keeps its words and loses its mark, in one step of undo', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    const passage = nb.addPassage(null, 'Sing');
    nb.addText(id, 'Sing', passage);
    nb.addText(id, 'and more', passage);
    expect(nb.snippet(id)!.holds).toMatchObject({ passages: true, own: false });
    nb.undoManager.stopCapturing();
    nb.ownWords(id, passage);
    expect(nb.snippet(id)!.holds).toMatchObject({ passages: false, own: true });
    expect(nb.snippet(id)!.words).toContain('sing');
    nb.undo();
    expect(nb.snippet(id)!.holds).toMatchObject({ passages: true, own: false });
  });

  it('a passage changed since it was taken is told, and brought back', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    const passage = nb.addPassage(null, 'Sing, goddess\nthe wrath');
    nb.addText(id, 'Sing, goddess\nthe wrath', passage);
    expect(nb.readsNow(id, passage)).toBe('Sing, goddess\nthe wrath');
    expect(nb.changedSince(id, passage)).toBe(false);
    // The writer changes words within it, and writes beside it.
    const view = editor(nb, id);
    const doc = view.state.doc;
    view.dispatch(view.state.tr.delete(1, 6)); // "Sing," gone
    view.dispatch(view.state.tr.insertText('Mine. ', 1));
    expect(nb.readsNow(id, passage)).toBe(' goddess\nthe wrath');
    expect(nb.changedSince(id, passage)).toBe(true);
    expect(doc).not.toBe(view.state.doc);
    nb.undoManager.stopCapturing();
    expect(nb.bringBack(id, passage)).toBe(true);
    expect(nb.readsNow(id, passage)).toBe('Sing, goddess\nthe wrath');
    expect(nb.changedSince(id, passage)).toBe(false);
    // The writer's own words stay.
    expect(asEditorReads(nb, id).textContent).toContain('Mine.');
    expect(asEditorReads(nb, id).childCount).toBe(2);
    nb.undo();
    expect(nb.changedSince(id, passage)).toBe(true);
  });

  it('what became of a piece is recorded and not undone', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    nb.undoManager.stopCapturing();
    nb.went(id, { what: 'quotation', project: 'P', name: 'Wrath', element: 'E' });
    expect(nb.snippet(id)!.went).toEqual([
      expect.objectContaining({ what: 'quotation', project: 'P', name: 'Wrath', element: 'E' }),
    ]);
    nb.undo();
    expect(nb.snippet(id)).toBeUndefined();
  });
});

describe('the notebook saved and loaded', () => {
  it('what is written is appended, and the state says the summary', async () => {
    const appended: Uint8Array[] = [];
    const saved: NotebookSummary[] = [];
    const persistence: NotebookPersistence = {
      append: async (update) => {
        appended.push(update);
      },
      saveState: async (_state, summary) => {
        saved.push(summary);
      },
    };
    const nb = new Notebook(persistence);
    const id = nb.addSnippet();
    nb.addText(id, 'Kept');
    await nb.flush();
    expect(appended.length).toBe(1);
    await nb.snapshot();
    expect(saved).toEqual([{ notes: 1, files: [] }]);

    const again = new Notebook();
    again.load(null, appended);
    expect(again.snippet(id)!.words).toContain('kept');
    expect(again.canUndo).toBe(false);
  });

  it('what another window wrote is applied, and not written again', async () => {
    const append = vi.fn(async () => {});
    const nb = new Notebook({ append, saveState: async () => {} });
    const other = new Notebook();
    // A window of this version writes snippets of the new shape: a note of the old shape heard
    // from elsewhere is brought to the new here, and that is written (`reshape.test.ts`).
    const id = other.addTextSnippet({ name: 'Elsewhere' });
    nb.applyFromWindow(Y.encodeStateAsUpdate(other.doc));
    expect(nb.snippet(id)!.name).toBe('Elsewhere');
    await nb.flush();
    expect(append).not.toHaveBeenCalled();
    expect(nb.canUndo).toBe(false);
  });

  it('closed, it lets its document go', async () => {
    const nb = new Notebook();
    await nb.close();
    expect(nb.closed).toBe(true);
  });
});

describe('the first reading of a text snippet', () => {
  it('says whether the text reads otherwise than when it was collected, and brings it back in one step of undo', () => {
    const nb = new Notebook();
    const id = nb.addTextSnippet({ name: 'Taken', first: 'Owls hunt.\nThey see well.' });
    nb.addText(id, 'Owls hunt.\nThey see well.');
    nb.checkpoint();
    expect(nb.readsNowPlain(id)).toBe('Owls hunt.\nThey see well.');
    expect(nb.changedFromFirst(id)).toBe(false);
    nb.addText(id, 'And more.');
    nb.checkpoint();
    expect(nb.changedFromFirst(id)).toBe(true);
    expect(nb.bringBackFirst(id)).toBe(true);
    expect(nb.readsNowPlain(id)).toBe('Owls hunt.\nThey see well.');
    expect(nb.changedFromFirst(id)).toBe(false);
    nb.undo();
    expect(nb.readsNowPlain(id)).toBe('Owls hunt.\nThey see well.\nAnd more.');
  });

  it('has nothing to say of a snippet with no first reading, or of a note of the old shape', () => {
    const nb = new Notebook();
    const written = nb.addTextSnippet();
    nb.addText(written, 'Mine.');
    expect(nb.changedFromFirst(written)).toBe(false);
    expect(nb.bringBackFirst(written)).toBe(false);
    const old = nb.addSnippet();
    expect(nb.changedFromFirst(old)).toBe(false);
  });
});
