import { EditorState, NodeSelection, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { ySyncPlugin } from 'y-prosemirror';
import { tick } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import type { Block } from '$lib/api/text';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import type { Undone } from '$lib/project/model/undone';
import { bodySchema } from '$lib/project/model/schema';
import { PROJECT } from '$lib/project/model/types';
import { insertFigure, insertFootnote, toggle } from './base/commands';
import { bodyPlugins } from './plugins';
import { goBackTo, sharedUndo } from './undo';

/** What is selected in an editor and is taken away by undo, or in another editor of the same text (`undo.ts`). */

let views: EditorView[] = [];
afterEach(() => {
  for (const v of views) v.destroy();
  views = [];
  document.body.innerHTML = '';
});

const para = (text: string): Block => ({
  kind: 'paragraph',
  name: 'text',
  indent: 0,
  content: [{ kind: 'text', text, marks: {} }],
});

/** A document with these paragraphs as its text. */
function project(...paragraphs: string[]): Project {
  const p = new Project(null);
  p.begin('A book');
  p.transact(() => writeBody(p.fragment(PROJECT, 'body')!, paragraphs.map(para)));
  p.undoManager.clear();
  return p;
}

/** An editor of that, with the cursor after so many letters of its first paragraph. */
function editor(p: Project, at = 1): EditorView {
  const plugins = bodyPlugins(bodySchema, { undo: () => {}, redo: () => {} });
  const view = new EditorView(document.body.appendChild(document.createElement('div')), {
    state: EditorState.create({
      schema: bodySchema,
      plugins: [ySyncPlugin(p.fragment(PROJECT, 'body')!), sharedUndo(p.undoManager), ...plugins],
    }),
  });
  views.push(view);
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 1 + at)));
  return view;
}

/** What stands in the text, block by block. */
const shape = (v: EditorView) =>
  v.state.doc.content.content.map((n) =>
    n.isTextblock ? n.children.map((one) => one.text ?? one.type.name).join('') : n.type.name,
  );
const image = { hash: 'a'.repeat(64), extension: 'png', name: '' };
const select = (v: EditorView, name: string) => {
  let at = -1;
  v.state.doc.descendants((node, pos) => {
    if (at < 0 && node.type.name === name) at = pos;
  });
  v.dispatch(v.state.tr.setSelection(NodeSelection.create(v.state.doc, at)));
};
/** What the letter x comes to when it is typed now. */
const typed = (v: EditorView) => {
  v.dispatch(v.state.tr.insertText('x'));
  return shape(v);
};

describe('what is selected and goes', () => {
  it('leaves the cursor where it stood, when undo takes away a note that was just put in', () => {
    const p = project('abc');
    const v = editor(p, 3);
    insertFootnote(v.state, v.dispatch);
    expect(shape(v)).toEqual(['abcfootnote']);
    expect(v.state.selection).toBeInstanceOf(NodeSelection);
    p.undo();
    expect(shape(v)).toEqual(['abc']);
    expect(typed(v)).toEqual(['abcx']);
    // The next undo is of the letter.
    p.undo();
    expect(shape(v)).toEqual(['abc']);
  });

  it.each([
    ['between two paragraphs', ['One', 'Two'], ['One', 'xTwo']],
    ['last in the text', ['One'], ['One', 'x']],
  ])('does not select what comes after an image %s', (_where, paragraphs, after) => {
    const p = project(...paragraphs);
    const v = editor(p, 3);
    insertFigure(image)(v.state, v.dispatch);
    select(v, 'figure');
    p.undo();
    expect(v.state.selection).toBeInstanceOf(TextSelection);
    expect(shape(v)).toEqual(paragraphs);
    if (paragraphs.length > 1) expect(typed(v)).toEqual(after);
  });

  it('leaves the cursor there too when it is taken away in another side; what stays is selected still', () => {
    const p = project('One', 'Two');
    const [v, w] = [editor(p, 3), editor(p, 3)];
    insertFigure(image)(v.state, v.dispatch);
    select(v, 'figure');
    const pos = v.state.selection.from;
    w.dispatch(w.state.tr.insertText('and ', 1).delete(pos + 6, pos + 7));
    expect(shape(v)).toEqual(['and One', 'figure', 'wo']);
    expect((v.state.selection as NodeSelection).node?.type.name).toBe('figure');
    w.dispatch(w.state.tr.delete(pos + 4, pos + 5));
    expect(shape(v)).toEqual(['and One', 'wo']);
    expect(v.state.selection).toBeInstanceOf(TextSelection);
  });
});

describe('where an undo and a redo go', () => {
  /** What is selected, as where it begins and ends. */
  const at = ({ state: { selection } }: EditorView) => [selection.from, selection.to];
  const go = (v: EditorView, from: number, to = from) =>
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, from, to)));
  /** The place that is told of when something is undone, and the editor taken there. */
  async function told(p: Project, does: () => void, v?: EditorView): Promise<Undone | null> {
    let undone: Undone | null = null;
    const off = p.onUndone((one) => (undone = one));
    does();
    await tick();
    off();
    const { text } = (undone ?? {}) as Partial<Undone>;
    if (v && text) expect(goBackTo(v, text.selected)).toBe(true);
    return undone;
  }

  it('is where the cursor was before what was undone, and after what is done again, wherever it is now', async () => {
    const p = project('One of them', 'Two');
    const v = editor(p);
    go(v, 5, 8);
    v.dispatch(v.state.tr.insertText('and'));
    p.checkpoint();
    go(v, 14);
    const undone = await told(p, () => p.undo(), v);
    expect(shape(v)).toEqual(['One of them', 'Two']);
    expect(at(v)).toEqual([5, 8]);
    expect(undone).toMatchObject({
      elements: [PROJECT],
      text: { part: 'body' },
      spot: { element: PROJECT, steps: [{ block: 0 }], at: 4, to: 7 },
    });
    go(v, 14);
    await told(p, () => p.redo(), v);
    expect(shape(v)).toEqual(['One andthem', 'Two']);
    expect(at(v)).toEqual([8, 8]);
  });

  it('is there at once in the editor that has the keys', () => {
    const p = project('One of them', 'Two');
    const v = editor(p);
    v.hasFocus = () => true;
    v.setProps({ handleScrollToSelection: () => true });
    go(v, 1, 4);
    toggle('strong')(v.state, v.dispatch);
    go(v, 14);
    p.undo();
    expect(at(v)).toEqual([1, 4]);
  });

  it('selects an image that comes back', async () => {
    const p = project('One', 'Two');
    const v = editor(p, 3);
    insertFigure(image)(v.state, v.dispatch);
    p.checkpoint();
    select(v, 'figure');
    v.dispatch(v.state.tr.deleteSelection());
    go(v, 1);
    await told(p, () => p.undo(), v);
    expect((v.state.selection as NodeSelection).node?.type.name).toBe('figure');
  });

  it('is read out of what was undone, where that was not done in an editor', async () => {
    const p = project('One', 'Two');
    const body = p.fragment(PROJECT, 'body')!;
    p.transact(() => writeBody(body, [para('One'), para('Two'), para('Three')]));
    p.checkpoint();
    const v = editor(p);
    const undone = await told(p, () => p.undo(), v);
    expect(shape(v)).toEqual(['One', 'Two']);
    expect(undone?.elements).toEqual([PROJECT]);
    expect(undone?.spot).toMatchObject({ element: PROJECT });
  });

  it('is the elements that were moved or come back, and nothing in a text', async () => {
    const p = project('One');
    const [a, b] = [p.addChild(PROJECT, { title: 'A' })!, p.addChild(PROJECT)!];
    p.checkpoint();
    p.remove([a, b]);
    p.checkpoint();
    expect(await told(p, () => p.undo())).toEqual({ elements: [a, b], text: null, spot: null });
    p.move([b], PROJECT, 0);
    p.checkpoint();
    expect((await told(p, () => p.undo()))?.elements).toEqual([b]);
    // What is said of the pages alone is at no place.
    p.sayDesign(PROJECT, { 'styles/text/size': 12 });
    p.checkpoint();
    expect(await told(p, () => p.undo())).toBeNull();
  });

  it('is in the text for what was adjusted there, and only on a page for a box', async () => {
    const p = project('One', 'Two');
    const from = { steps: [{ block: 1 }], at: 0 };
    const undoneOf = async (on: 'box' | 'line') => {
      const id = p.adjust(PROJECT, { on, from, said: { x: 1 } })!;
      p.checkpoint();
      p.adjust(PROJECT, { on, from, said: { x: 2 } }, id);
      p.checkpoint();
      return told(p, () => p.undo());
    };
    const spot = { element: PROJECT, ...from };
    expect(await undoneOf('box')).toMatchObject({ elements: [PROJECT], text: null, spot });
    expect(await undoneOf('line')).toMatchObject({ text: { part: 'body' }, spot });
  });
});
