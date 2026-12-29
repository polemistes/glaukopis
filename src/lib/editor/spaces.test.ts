import { Fragment, Slice } from 'prosemirror-model';
import { EditorState, TextSelection } from 'prosemirror-state';
import { DecorationSet, EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import { readBlocks } from '$lib/org/read';
import { writeBlocks } from '$lib/org/write';
import { blocksHtml } from '$lib/figures/html';
import { paragraph } from '$lib/project/model/text';
import { HARD_SPACE, insertHardSpace, insertTab, TAB } from './spaces';
import { bodyPlugins } from './plugins';
import { bodySchema, titleSchema } from '$lib/project/model/schema';
import { pastedInName } from './clipboard';

const views: EditorView[] = [];

function editor(text = ''): EditorView {
  const place = document.body.appendChild(document.createElement('div'));
  const view = new EditorView(place, {
    state: EditorState.create({
      schema: bodySchema,
      plugins: bodyPlugins(bodySchema, { undo: () => {}, redo: () => {} }),
    }),
  });
  views.push(view);
  if (text) view.dispatch(view.state.tr.insertText(text));
  return view;
}

/** Where the signs of a space stand, as places in the text. */
function signs(view: EditorView, space: string): number[] {
  const found: number[] = [];
  view.someProp('decorations', (f) => {
    const set = f(view.state);
    if (set instanceof DecorationSet)
      for (const d of set.find()) if (d.spec.space === space) found.push(d.from);
  });
  return found.sort((a, b) => a - b);
}

afterEach(() => {
  for (const v of views.splice(0)) {
    v.dom.parentElement?.remove();
    v.destroy();
  }
});

describe('the hard space', () => {
  it('is written at the cursor as the character U+00A0, in the place of what is selected', () => {
    const view = editor('p. 12');
    // The ordinary space between "p." and "12" selected.
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 3, 4)));
    insertHardSpace(view.state, view.dispatch, view);
    expect(view.state.doc.textContent).toBe(`p.${HARD_SPACE}12`);
  });

  it('is ringed where it is written and where it was already, and the ring goes with it', () => {
    const view = editor(`a${HARD_SPACE}b c`);
    expect(signs(view, HARD_SPACE)).toEqual([2]);
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 6)));
    insertHardSpace(view.state, view.dispatch, view);
    expect(signs(view, HARD_SPACE)).toEqual([2, 6]);
    // Written before it, the ring moves with the space; taken away, the ring goes.
    view.dispatch(view.state.tr.insertText('xx', 1));
    expect(signs(view, HARD_SPACE)).toEqual([4, 8]);
    view.dispatch(view.state.tr.delete(4, 5));
    expect(signs(view, HARD_SPACE)).toEqual([7]);
    expect(view.dom.querySelectorAll('.hard-space').length).toBe(1);
  });

  it('is ringed in a text drawn without an editor', () => {
    const html = blocksHtml([
      paragraph([{ kind: 'text', text: `3${HARD_SPACE}km`, marks: {} }], 'text'),
    ]);
    expect(html).toContain(`3<span class="hard-space">${HARD_SPACE}</span>km`);
  });

  it('stays itself in the Org form, written and read again', () => {
    const blocks = [
      paragraph([{ kind: 'text', text: `Dr.${HARD_SPACE}Watson`, marks: {} }], 'text'),
    ];
    const org = writeBlocks(blocks);
    expect(org).toContain(`Dr.${HARD_SPACE}Watson`);
    const back = readBlocks(org);
    expect(JSON.stringify(back)).toContain(`Dr.${HARD_SPACE}Watson`);
  });
});

describe('the tab', () => {
  it('is written at the cursor, and the key Tab goes on setting the line in', () => {
    const view = editor('Soup 90');
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 5, 6)));
    const press = (more: KeyboardEventInit) =>
      view.dom.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true, ...more }),
      );
    press({ ctrlKey: true });
    expect(view.state.doc.textContent).toBe(`Soup${TAB}90`);
    expect(view.state.doc.firstChild!.attrs.indent).toBe(0);
    press({});
    expect(view.state.doc.textContent).toBe(`Soup${TAB}90`);
    expect(view.state.doc.firstChild!.firstChild!.attrs.indent).toBe(1);
  });

  it('has its sign, in an editor and in a text drawn without one', () => {
    const view = editor('Soup');
    insertTab(view.state, view.dispatch, view);
    expect(signs(view, TAB)).toEqual([5]);
    expect(signs(view, HARD_SPACE)).toEqual([]);
    const html = blocksHtml([paragraph([{ kind: 'text', text: `Soup${TAB}90`, marks: {} }])]);
    expect(html).toContain(`Soup<span class="tab-space">${TAB}</span>90`);
  });

  it('is a space in a name', () => {
    const name = Slice.maxOpen(Fragment.from(titleSchema.text(`1${TAB}Spring`)));
    expect(pastedInName(name).content.textBetween(0, 8)).toBe('1 Spring');
  });
});
