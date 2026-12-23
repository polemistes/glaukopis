import type { Node } from 'prosemirror-model';
import { Slice } from 'prosemirror-model';
import { EditorState, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { draggedIn, movesDragged } from './dragged';
import { bodySchema } from '$lib/project/model/schema';

const { paragraph } = bodySchema.nodes;
const p = (words = '') => paragraph.create({ kind: 'text' }, words ? bodySchema.text(words) : null);
const text = (...blocks: Node[]) => bodySchema.node('doc', null, blocks);

/** A text as its blocks. */
const shape = (doc: Node): string =>
  Array.from({ length: doc.childCount }, (_, i) => doc.child(i).textContent).join(' | ');

const plugin = movesDragged();
let view: EditorView;

/** The editor of a text, which says the pointer is at `at.pos`. */
function editor(doc: Node, at: { pos: number }, from = 1, to = from): EditorView {
  view = new EditorView(document.createElement('div'), {
    state: EditorState.create({
      doc,
      selection: TextSelection.create(doc, from, to),
      plugins: [plugin],
    }),
  });
  view.posAtCoords = () => ({ pos: at.pos, inside: -1 });
  return view;
}

/** The event of a drag, as far as it is read here. */
const event = () =>
  ({
    clientX: 0,
    clientY: 0,
    dataTransfer: { clearData() {}, setData() {}, setDragImage() {}, effectAllowed: 'none' },
  }) as unknown as DragEvent;

const begin = (v: EditorView) => {
  plugin.props.handleDOMEvents!.dragstart!.call(plugin, v, event());
  vi.runAllTimers();
};
const drop = (v: EditorView, moved = true) =>
  plugin.props.handleDrop!.call(plugin, v, event(), Slice.empty, moved);

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  view?.destroy();
  vi.useRealTimers();
});

describe('words that are dragged', () => {
  it('are kept from where the drag begins, and selected again before the editor reads the drop', () => {
    // "alpha beta gamma": beta is at 7 to 11.
    const at = { pos: 9 };
    const v = editor(text(p('alpha beta gamma'), p('delta')), at, 7, 11);
    begin(v);
    expect(draggedIn(v)).toEqual({ from: 7, to: 11 });
    // The web view lets the selection go when the drag has begun.
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 9)));
    at.pos = 23;
    // The editor goes on, and takes its selection away.
    expect(drop(v)).toBe(false);
    expect([v.state.selection.from, v.state.selection.to]).toEqual([7, 11]);
    expect(draggedIn(v)).toBeNull();
  });

  it('are found where they stand after the text was changed meanwhile', () => {
    const at = { pos: 9 };
    const v = editor(text(p('alpha beta gamma'), p('delta')), at, 7, 11);
    begin(v);
    v.dispatch(v.state.tr.insertText('Now ', 1));
    expect(draggedIn(v)).toEqual({ from: 11, to: 15 });
    v.dispatch(v.state.tr.delete(10, 16));
    expect(draggedIn(v)).toBeNull();
  });

  it('stay where they are when they are dropped on themselves', () => {
    const at = { pos: 9 };
    const v = editor(text(p('alpha beta gamma')), at, 7, 11);
    begin(v);
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 9)));
    expect(drop(v)).toBe(true);
    expect(shape(v.state.doc)).toBe('alpha beta gamma');
    expect(draggedIn(v)).toBeNull();
  });

  it('are left to the editor where they are copied, and where nothing of this text is dragged', () => {
    const at = { pos: 9 };
    const v = editor(text(p('alpha beta gamma'), p('delta')), at, 7, 11);
    expect(drop(v)).toBe(false);
    begin(v);
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 9)));
    at.pos = 23;
    expect(drop(v, false)).toBe(false);
    expect(v.state.selection.empty).toBe(true);
  });

  it('are not kept where the press was beside the selection, or nothing is selected', () => {
    const v = editor(text(p('alpha beta gamma')), { pos: 14 }, 7, 11);
    begin(v);
    expect(draggedIn(v)).toBeNull();
    const w = editor(text(p('alpha beta gamma')), { pos: 9 }, 9);
    begin(w);
    expect(draggedIn(w)).toBeNull();
  });
});
