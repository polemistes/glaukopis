import { NodeSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import { bodySchema } from '$lib/project/model/schema';
import { editorOf } from './testing';
import { FootnoteView } from './views.svelte';

let view: EditorView | undefined;
afterEach(() => {
  view?.destroy();
  view = undefined;
  document.body.innerHTML = '';
});

describe('a note that is open', () => {
  it('is not selected together with its words in the text by a press there with Shift', () => {
    view = editorOf(['text: See|']);
    // jsdom has no places for the editor to ask for.
    view.posAtCoords = () => null;
    view.setProps({
      nodeViews: { footnote: (node, v, getPos) => new FootnoteView(node, v, getPos) },
    });
    const note = bodySchema.nodes.footnote.create(null, bodySchema.text('The two of them.'));
    view.dispatch(view.state.tr.insert(4, note));
    const words = view.dom.querySelector('.footnote')!;
    /** Whether the web view may do what a press asks of it. */
    const may = (shiftKey: boolean) =>
      words.dispatchEvent(
        new MouseEvent('mousedown', { shiftKey, bubbles: true, cancelable: true }),
      );
    expect(may(true)).toBe(true);
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 4)));
    expect(document.querySelector('.note-panel .prose')?.textContent).toBe('The two of them.');
    expect(may(true)).toBe(false);
  });
});
