import { EditorState, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { ySyncPlugin, yUndoPlugin, yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import { afterEach, describe, expect, it } from 'vitest';
import { bodySchema } from '$lib/editor/schema';
import { divideHere } from './dividing';
import { treeKeptNowhere, type SnippetTree } from './tree/snippets.svelte';
import { CARD_WIDTH } from './model/places';

const HASH = 'a'.repeat(64);

function asEditorReads(nb: SnippetTree, id: string) {
  const node = yXmlFragmentToProseMirrorRootNode(nb.fragment(id)!, bodySchema);
  node.check();
  return node;
}

let views: EditorView[] = [];

/** An editor bound to the text of a snippet, as the page of the notebook binds one. */
function editor(nb: SnippetTree, id: string): EditorView {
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

/** Puts the cursor, or a selection, in an editor. */
function select(view: EditorView, from: number, to = from) {
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, from, to)));
}

/** The place in the editor's document just before the given words. */
function before(view: EditorView, words: string): number {
  let at = -1;
  view.state.doc.descendants((node, pos) => {
    if (at < 0 && node.isText && node.text!.includes(words)) at = pos + node.text!.indexOf(words);
  });
  if (at < 0) throw new Error(`no ${words}`);
  return at;
}

afterEach(() => {
  for (const v of views) v.destroy();
  views = [];
  document.body.innerHTML = '';
});

/** A snippet of three paragraphs, the second taken in a passage, in a box, with tags, put on the surface. */
function snippetToDivide() {
  const nb = treeKeptNowhere();
  const box = nb.addBox('Box');
  const id = nb.addSnippet({ box, tags: ['owl', 'Athena'], at: { x: 40, y: 60 }, width: 300 });
  const passage = nb.addPassage(null, 'Sing, goddess, the wrath');
  nb.addText(id, 'First paragraph');
  nb.addText(id, 'Sing, goddess, the wrath', passage);
  nb.addText(id, 'Last paragraph');
  nb.checkpoint();
  return { nb, box, id, passage, view: editor(nb, id) };
}

describe('a snippet divided by Alt+Enter, as an element is', () => {
  it('the paragraph the cursor is in and all after it are a new snippet beside the old, in one step of undo', () => {
    const { nb, box, id, view } = snippetToDivide();
    select(view, before(view, 'the wrath'));
    const made = divideHere(nb, id, view)!;
    expect(made).toBeTruthy();

    const old = asEditorReads(nb, id);
    expect(old.childCount).toBe(1);
    expect(old.child(0).textContent).toBe('First paragraph');
    const cut = asEditorReads(nb, made);
    expect(cut.childCount).toBe(2);
    // The paragraph stays a paragraph of the text: Snippets names a snippet by its time.
    expect(cut.child(0).textContent).toBe('Sing, goddess, the wrath');
    expect(cut.child(1).textContent).toBe('Last paragraph');
    expect(nb.snippet(made)!.name).toBeTruthy();
    // In the same box, with the same tags, beside the old.
    expect(nb.snippet(made)).toMatchObject({
      box,
      tags: ['Athena', 'owl'],
      at: { x: 40 + 300 + 24, y: 60 },
      width: null,
      height: null,
    });
    expect(nb.list[0].id).toBe(made);

    nb.undo();
    expect(nb.snippet(made)).toBeUndefined();
    expect(asEditorReads(nb, id).childCount).toBe(3);
    expect(asEditorReads(nb, id).textContent).toBe(
      'First paragraphSing, goddess, the wrathLast paragraph',
    );
    nb.redo();
    expect(nb.snippet(made)).toBeDefined();
    expect(asEditorReads(nb, id).childCount).toBe(1);
  });

  it('a text snippet in a stack is divided into one after it in the stack, with its sources and what is known of it', () => {
    const nb = treeKeptNowhere();
    const source = nb.addSource({ sort: 'words', words: 'A broadcast' });
    const id = nb.addTextSnippet({ name: 'Heard', sources: [source], about: { way: 'written' } });
    nb.addText(id, 'One\nTwo');
    const next = nb.addTextSnippet({ name: 'Next' });
    const stack = nb.stack([id, next])!;
    nb.checkpoint();
    const view = editor(nb, id);
    select(view, before(view, 'Two') + 1);
    const made = divideHere(nb, id, view)!;
    expect(nb.snippet(made)).toMatchObject({
      kind: 'text',
      in: stack,
      at: null,
      sources: [source],
      about: { way: 'written' },
    });
    expect(nb.stacks.get(stack)!.snippets).toEqual([id, made, next]);
    nb.undo();
    expect(nb.snippet(made)).toBeUndefined();
    expect(nb.stacks.get(stack)!.snippets).toEqual([id, next]);
  });

  it('nothing in the first paragraph, which would leave the old empty, nor in an empty snippet', () => {
    const nb = treeKeptNowhere();
    const id = nb.addSnippet();
    nb.addText(id, 'One\nTwo');
    const view = editor(nb, id);
    select(view, 2);
    expect(divideHere(nb, id, view)).toBeNull();
    expect(nb.list.length).toBe(1);

    const empty = nb.addSnippet();
    const blank = editor(nb, empty);
    select(blank, 1);
    expect(divideHere(nb, empty, blank)).toBeNull();
  });

  it('a figure after the paragraph goes with what follows', () => {
    const nb = treeKeptNowhere();
    const id = nb.addSnippet();
    nb.addText(id, 'Words first\nBefore the picture');
    nb.addFigure(id, { hash: HASH, name: 'owl.png', extension: 'png', alt: 'An owl' });
    const view = editor(nb, id);
    select(view, before(view, 'the picture'));
    const made = divideHere(nb, id, view)!;
    const cut = asEditorReads(nb, made);
    expect(cut.child(0).textContent).toBe('Before the picture');
    expect(cut.child(1).type.name).toBe('figure');
    expect(cut.child(1).attrs).toMatchObject({ file: HASH, alt: 'An owl' });
    expect(asEditorReads(nb, id).textContent).toBe('Words first');
  });

  it('with words selected, they and all after them go; what stands before them stays', () => {
    const { nb, box, id, view } = snippetToDivide();
    select(view, before(view, 'goddess'), before(view, 'goddess') + 7);
    const made = divideHere(nb, id, view)!;
    const cut = asEditorReads(nb, made);
    expect(cut.childCount).toBe(2);
    expect(cut.child(0).textContent).toBe('goddess, the wrath');
    expect(cut.child(1).textContent).toBe('Last paragraph');
    expect(asEditorReads(nb, id).textContent).toBe('First paragraphSing,');
    expect(nb.snippet(made)).toMatchObject({ box, at: { x: 364, y: 60 } });
    expect(CARD_WIDTH).toBe(280);
  });
});
