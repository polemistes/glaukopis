import { EditorState, NodeSelection, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { ySyncPlugin } from 'y-prosemirror';
import { afterEach, describe, expect, it } from 'vitest';
import type { Block } from '$lib/api/text';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { bodySchema } from '$lib/project/model/schema';
import { PROJECT } from '$lib/project/model/types';
import { insertFigure, insertFootnote } from './base/commands';
import { bodyPlugins } from './plugins';
import { sharedUndo } from './undo';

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
