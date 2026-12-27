import { Slice } from 'prosemirror-model';
import { NodeSelection, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import { bodySchema } from '$lib/project/model/schema';
import { insertFootnote, toggle } from './base/commands';
import { citationLabel } from './base/references.svelte';
import { editorUi, quietly, viewsByDom } from './base/ui.svelte';
import { editorOf, shapeOf } from './testing';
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

  it('opens where it is pressed also when the cursor has passed over it and it is selected', () => {
    view = editorOf(['text: See|']);
    view.posAtCoords = () => null;
    view.setProps({
      nodeViews: { footnote: (node, v, getPos) => new FootnoteView(node, v, getPos) },
    });
    const note = bodySchema.nodes.footnote.create(null, bodySchema.text('The two of them.'));
    view.dispatch(view.state.tr.insert(4, note));
    const v = view;
    quietly(v, () => v.dispatch(v.state.tr.setSelection(NodeSelection.create(v.state.doc, 4))));
    expect(document.querySelector('.note-panel')).toBeNull();
    v.dom.querySelector('.footnote')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(document.querySelector('.note-panel')).not.toBeNull();
  });

  it('has the tools for writing, which leave it open, and is let go of by a press elsewhere', () => {
    view = editorOf(['text: See|']);
    view.posAtCoords = () => null;
    view.setProps({
      nodeViews: { footnote: (node, v, getPos) => new FootnoteView(node, v, getPos) },
    });
    const note = bodySchema.nodes.footnote.create(null, bodySchema.text('Both of them.'));
    view.dispatch(view.state.tr.insert(4, note));
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 4)));
    const inner = viewsByDom.get(document.querySelector('.note-panel .prose')!)!;
    // jsdom has no focus of its own to give.
    inner.hasFocus = () => true;
    inner.setProps({ handleScrollToSelection: () => true });
    inner.dispatch(inner.state.tr.setSelection(TextSelection.create(inner.state.doc, 0, 4)));
    const said = editorUi.selection!;
    expect(said).toMatchObject({ kind: 'note', empty: false });
    expect(said.view).toBe(inner);
    // The part of the window it is written in is that which its place in the text is in.
    expect(view.dom.contains(said.stands!)).toBe(true);
    toggle('strong')(said.view.state, said.view.dispatch);
    expect(view.state.doc.nodeAt(4)!.firstChild!.marks[0].type.name).toBe('strong');
    const press = (on: Element) =>
      on.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
    const tools = document.body.appendChild(document.createElement('div'));
    tools.dataset.writingTools = '';
    press(tools);
    expect(document.querySelector('.note-panel')).not.toBeNull();
    press(document.body);
    expect(document.querySelector('.note-panel')).toBeNull();
    expect(editorUi.selection).toBeNull();
  });

  it('keeps Tab between its words and where it stands, also with Shift', () => {
    view = editorOf(['text: See|']);
    view.setProps({
      nodeViews: { footnote: (node, v, getPos) => new FootnoteView(node, v, getPos) },
    });
    const note = bodySchema.nodes.footnote.create(null, bodySchema.text('The two of them.'));
    view.dispatch(view.state.tr.insert(4, note));
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 4)));
    const words = document.querySelector<HTMLElement>('.note-panel .prose')!;
    const place = document.querySelector<HTMLElement>('.note-panel select')!;
    words.focus();
    const tab = (init: KeyboardEventInit) => {
      const event = { bubbles: true, cancelable: true, ...init };
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', event));
      return document.activeElement;
    };
    expect(tab({ key: 'Tab', code: 'Tab' })).toBe(place);
    expect(tab({ key: 'Unidentified', code: 'Tab', shiftKey: true })).toBe(words);
  });

  it('has a break between the paragraphs that are pasted into it', () => {
    view = editorOf(['text: See|']);
    view.posAtCoords = () => null;
    let open: FootnoteView | undefined;
    view.setProps({
      nodeViews: { footnote: (node, v, getPos) => (open = new FootnoteView(node, v, getPos)) },
    });
    insertFootnote(view.state, view.dispatch);
    expect(open).toBeDefined();
    const inner = viewsByDom.get(document.querySelector('.note-panel .prose')!)!;
    inner.setProps({ handleScrollToSelection: () => true });
    const paste = (html: string) => inner.pasteHTML(html, new Event('paste') as ClipboardEvent);
    paste('<p>One.</p><p><em>Two</em>.</p><p></p>');
    expect(shapeOf(view)).toEqual(['text: See[footnote]']);
    const note = () =>
      view!.state.doc.nodeAt(4)!.children.map((n) => (n.isText ? n.text : `[${n.type.name}]`));
    expect(note()).toEqual(['One.', '[hard_break]', 'Two', '.']);
    paste('<p>Alone.</p>');
    expect(note().at(-1)).toBe('.Alone.');
  });

  it('copies a citation in it as it is shown, as the text does', () => {
    view = editorOf(['text: See|'], { language: () => 'en' });
    view.posAtCoords = () => null;
    const cited = [{ id: 'R1', locator: '73' }];
    view.setProps({
      nodeViews: { footnote: (node, v, getPos) => new FootnoteView(node, v, getPos) },
    });
    const { footnote, citation } = bodySchema.nodes;
    const note = footnote.create(null, [
      bodySchema.text('So '),
      citation.create({ items: cited, mode: 'normal' }),
    ]);
    view.dispatch(view.state.tr.insert(4, note));
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 4)));
    const inner = viewsByDom.get(document.querySelector('.note-panel .prose')!)!;
    const { dom, text } = inner.serializeForClipboard(new Slice(inner.state.doc.content, 0, 0));
    const words = `So ${citationLabel(cited, 'normal', 'en')}`;
    expect([dom.textContent, text]).toEqual([words, words]);
  });

  it.each([
    ['a press elsewhere', () => document.body.dispatchEvent(new Event('pointerdown'))],
    [
      'Escape',
      () =>
        document
          .querySelector('.note-panel .prose')!
          .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })),
    ],
  ])('is taken away again by %s where nothing was written in it, and else stays', (_by, leave) => {
    view = editorOf(['text: See|']);
    view.posAtCoords = () => null;
    view.setProps({
      nodeViews: { footnote: (node, v, getPos) => new FootnoteView(node, v, getPos) },
    });
    insertFootnote(view.state, view.dispatch);
    leave();
    expect(document.querySelector('.note-panel')).toBeNull();
    expect(shapeOf(view)).toEqual(['text: See|']);
    insertFootnote(view.state, view.dispatch);
    const inner = viewsByDom.get(document.querySelector('.note-panel .prose')!)!;
    inner.dispatch(inner.state.tr.insertText('x'));
    leave();
    expect(document.querySelector('.note-panel')).toBeNull();
    expect(shapeOf(view)[0]).toContain('See[footnote]');
  });
});
