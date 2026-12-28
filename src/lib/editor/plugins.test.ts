import { GapCursor } from 'prosemirror-gapcursor';
import { EditorState, NodeSelection, Selection, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import { kindOf, setKind, toggle } from './base/commands';
import { bodyPlugins } from './plugins';
import { DOMSerializer, type Node } from 'prosemirror-model';
import { insertParallel } from './parallel';
import { bodySchema, safeHref } from '$lib/project/model/schema';
import { editorOf, shapeOf, type as typeIn } from './testing';

let view: EditorView | undefined;

function editor(): EditorView {
  const place = document.body.appendChild(document.createElement('div'));
  view = new EditorView(place, {
    state: EditorState.create({
      schema: bodySchema,
      plugins: bodyPlugins(bodySchema, { undo: () => {}, redo: () => {} }),
    }),
  });
  return view;
}

/** Types as a person does: one sign at a time, each offered to the rules first. */
function type(v: EditorView, text: string) {
  for (const sign of text) {
    const { from, to } = v.state.selection;
    const taken = v.someProp('handleTextInput', (f) =>
      f(v, from, to, sign, () => v.state.tr.insertText(sign, from, to)),
    );
    if (!taken) v.dispatch(v.state.tr.insertText(sign, from, to));
  }
}

/** The text with its marks written out, to be compared. */
function written(v: EditorView): string {
  const out: string[] = [];
  v.state.doc.descendants((node) => {
    if (node.isText) {
      const marks = node.marks
        .map((m) => m.type.name)
        .sort()
        .join('+');
      out.push(marks ? `<${marks}>${node.text}</>` : (node.text ?? ''));
    }
  });
  return out.join('');
}

afterEach(() => {
  view?.destroy();
  view = undefined;
  document.body.innerHTML = '';
});

describe('what is selected over several paragraphs', () => {
  it('is left as it is by a key that gives a control character, as Escape, and a letter takes its place', () => {
    const v = editor();
    type(v, 'One');
    v.dispatch(v.state.tr.split(v.state.selection.from));
    type(v, 'Two');
    const press = (charCode: number) => {
      v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 2, 8)));
      v.dom.dispatchEvent(
        new KeyboardEvent('keypress', { charCode, bubbles: true, cancelable: true }),
      );
      return v.state.doc.textBetween(0, v.state.doc.content.size, ' / ');
    };
    expect([press(27), press(127)]).toEqual(['One / Two', 'One / Two']);
    expect(press(97)).toBe('Oao');
  });
});

describe('an image that is selected', () => {
  it('is let go of by a press in the words right after it, also where those are none yet', () => {
    const v = editor();
    const { figure, paragraph } = bodySchema.nodes;
    const image = figure.create({ id: 'f', file: 'a'.repeat(64), extension: 'png' });
    const doc = bodySchema.node('doc', null, [image, paragraph.create({ kind: 'caption' })]);
    v.dispatch(v.state.tr.replaceWith(0, v.state.doc.content.size, doc.content));
    const select = () => v.dispatch(v.state.tr.setSelection(NodeSelection.create(v.state.doc, 0)));
    const press = (pos: number, target: Element, more: MouseEventInit = {}) => {
      const event = new MouseEvent('mouseup', { button: 0, ...more });
      Object.defineProperty(event, 'target', { value: target });
      return !!v.someProp('handleClick', (f) => f(v, pos, event));
    };
    select();
    expect(press(2, v.dom.querySelector('p')!)).toBe(true);
    expect(v.state.selection.toJSON()).toEqual({ type: 'text', anchor: 2, head: 2 });
    type(v, 'Evening');
    expect(v.state.doc.childCount).toBe(2);
    // A press on the image itself, or with Shift, is what it was.
    select();
    expect(press(1, v.nodeDOM(0) as Element)).toBe(false);
    expect(press(2, v.dom.querySelector('p')!, { shiftKey: true })).toBe(false);
    expect(v.state.selection).toBeInstanceOf(NodeSelection);
  });
});

describe('a key', () => {
  it('writes and deletes only where the text has the keys, and not where a button beside it was pressed', () => {
    const v = editor();
    type(v, 'One');
    const button = document.body.appendChild(document.createElement('button'));
    /** Whether the web view may do what a key asks of the text. */
    const may = (inputType: string) =>
      v.dom.dispatchEvent(
        new InputEvent('beforeinput', { inputType, bubbles: true, cancelable: true }),
      );
    const all = ['deleteContentForward', 'deleteWordBackward', 'insertText', 'insertParagraph'];
    v.focus();
    expect(all.map(may)).toEqual([true, true, true, true]);
    button.focus();
    expect(all.map(may)).toEqual([false, false, false, false]);
    // What is dropped or pasted comes as before.
    expect(['insertFromDrop', 'deleteByDrag', 'insertFromPaste'].map(may)).toEqual([
      true,
      true,
      true,
    ]);
  });
});

describe('the arrows beside two texts side by side, or a table, that stand at the edge of a text', () => {
  const { paragraph, parallel, parallel_side } = bodySchema.nodes;
  const side = () => parallel_side.create(null, paragraph.create());
  const alone = bodySchema.node('doc', null, [parallel.create(null, [side(), side()])]);
  /** What the arrow asks of what is around the text, from a place in it, where there is something to go to or not. */
  const asked = (key: string, from: (doc: Node) => Selection, there = true) => {
    const actions: string[] = [];
    const action = (what: string) => (actions.push(what), there);
    const plugins = bodyPlugins(bodySchema, { undo: () => {}, redo: () => {}, action });
    const place = document.body.appendChild(document.createElement('div'));
    const state = EditorState.create({ doc: alone, selection: from(alone), plugins });
    const view = new EditorView(place, { state });
    view.endOfTextblock = () => true;
    view.focus();
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    view.dom.dispatchEvent(event);
    const beside = view.state.selection instanceof GapCursor;
    view.destroy();
    return { actions, beside, taken: event.defaultPrevented };
  };
  const over = (doc: Node) => new GapCursor(doc.resolve(0));
  const under = (doc: Node) => new GapCursor(doc.resolve(doc.content.size));

  it('go out of the text from there, and stay where nothing is to go to', () => {
    expect(asked('ArrowUp', over)).toMatchObject({ actions: ['up-out'], taken: true });
    expect(asked('ArrowDown', under)).toMatchObject({ actions: ['down-out'], taken: true });
    const none = { beside: true, taken: true };
    expect(asked('ArrowUp', over, false)).toMatchObject(none);
    expect(asked('ArrowDown', under, false)).toMatchObject(none);
  });

  it('come there from within first, where a paragraph can be begun', () => {
    expect(asked('ArrowUp', Selection.atStart)).toMatchObject({ actions: [], beside: true });
    expect(asked('ArrowDown', Selection.atEnd)).toMatchObject({ actions: [], beside: true });
  });
});

it('puts two texts side by side in the place of an empty paragraph', () => {
  view = editorOf(['text: One', 'text: |', 'text: Two']);
  insertParallel(view.state, view.dispatch);
  expect(view.state.doc.children.map((n) => n.type.name)).toEqual([
    'paragraph',
    'parallel',
    'paragraph',
  ]);
  expect(view.state.selection.$from.node(1).type.name).toBe('parallel');
});

describe('links', () => {
  it('lead to the web, to an address or within the document, and nowhere that runs', () => {
    for (const href of [
      'https://example.org',
      'http://a.b/c?d#e',
      'mailto:a@b.no',
      'doi:10.1/x',
      '#part',
      'notes.html',
    ])
      expect(safeHref(href), href).toBe(true);
    for (const href of [
      'javascript:alert(1)',
      ' JavaScript:alert(1)',
      'java\tscript:alert(1)',
      'data:text/html,<b>',
      'vbscript:x',
      'file:///etc/passwd',
      null,
    ])
      expect(safeHref(href), String(href)).toBe(false);
  });

  it('that may not be followed are drawn without where they lead', () => {
    const draw = (href: string) => {
      const mark = bodySchema.marks.link.create({ href });
      const text = bodySchema.text('here', [mark]);
      const dom = DOMSerializer.fromSchema(bodySchema).serializeFragment(
        bodySchema.nodes.paragraph.create(null, text).content,
      );
      return (dom.firstChild as HTMLAnchorElement).getAttribute('href');
    };
    expect(draw('https://example.org')).toBe('https://example.org');
    expect(draw('javascript:alert(1)')).toBeNull();
  });
});

describe('what is put right as it is typed', () => {
  it('leaves the signs of Markdown as they are typed', () => {
    const v = editor();
    type(v, 'The *mênis* of **Achilles** and _so_ on');
    expect(written(v)).toBe('The *mênis* of **Achilles** and _so_ on');
  });

  it('makes dashes', () => {
    const v = editor();
    type(v, 'pp. 12--14 --- so...');
    expect(written(v)).toBe('pp. 12–14 — so…');
  });

  it('leaves what is code letter for letter', () => {
    const own = [{ id: 'listing', name: 'Listing', family: 'paragraph' as const, basedOn: 'code' }];
    for (const kind of ['code', 'listing']) {
      const v = editorOf([`${kind}: |`], { passageKinds: () => own });
      type(v, 'git commit --amend --- f(...args)');
      expect(shapeOf(v)).toEqual([`${kind}: git commit --amend --- f(...args)|`]);
      v.destroy();
    }
    const v = editor();
    toggle('code')(v.state, v.dispatch);
    type(v, 'f(...args) --');
    expect(written(v)).toBe('<code>f(...args) --</>');
  });

  it('opens the search for a work to cite by @ where a word could begin, but not in code, where it is a letter', () => {
    const said: string[] = [];
    const cite = () => void said.push('cite');
    const own = () => [{ id: 'shell', basedOn: 'code' }] as never;
    for (const [before, opens] of [
      ['text: See |', true],
      ['text: a|', false],
      ['code: |', false],
      ['shell: run |', false],
    ] as const) {
      const v = editorOf([before], { cite, passageKinds: own });
      typeIn(v, '@');
      expect([before, said.splice(0).length > 0]).toEqual([before, opens]);
      expect(shapeOf(v)).toEqual([opens ? before : before.replace('|', '@|')]);
    }
    const v = editorOf(['text: See |'], { cite });
    toggle('code')(v.state, v.dispatch);
    typeIn(v, '@media');
    expect([said, v.state.doc.textContent]).toEqual([[], 'See @media']);
  });

  it('begins a quotation and a list at the start of a line, a numbered list from its number', () => {
    const v = editor();
    type(v, '> Sing, goddess');
    expect(kindOf(v.state)).toBe('quote');
    expect(v.state.doc.textContent).toBe('Sing, goddess');
    const w = editor();
    type(w, '1. First');
    expect(kindOf(w.state)).toBe('numbered');
    // Counted from one: nothing is said of its line.
    expect(w.state.doc.firstChild!.firstChild!.isText).toBe(true);
    w.destroy();
    const u = editor();
    type(u, '7. Seventh');
    // Begun at another number: its line says so, by its mark.
    const mark = u.state.doc.firstChild!.firstChild!;
    expect(mark.type.name).toBe('linemark');
    expect(mark.attrs.number).toBe('7');
    expect(u.state.doc.textContent).toBe('Seventh');
    u.destroy();
    // Not within a paragraph of a kind already.
    const x = editor();
    type(x, '- Point');
    type(x, ' > not');
    expect(kindOf(x.state)).toBe('item');
    expect(x.state.doc.textContent).toBe('Point > not');
    x.destroy();
  });
});

describe('a sign typed after the mark of a line', () => {
  // The rules see a line mark, a leaf, as the object replacement character
  // in the text before the cursor; they look past it to the start of the line.
  it('makes a quotation, a list and a numbered list, keeping the mark', () => {
    const q = editorOf(['text: {n=12}|']);
    typeIn(q, '> Sing');
    expect(shapeOf(q)).toEqual(['quote: {n=12}Sing|']);
    q.destroy();
    const i = editorOf(['text: {-L}|']);
    typeIn(i, '- Point');
    expect(shapeOf(i)).toEqual(['item: {-L}Point|']);
    i.destroy();
    const n = editorOf(['text: {m=A}|']);
    typeIn(n, '7. Seventh');
    // The mark the line had is given the number, and keeps what it said.
    expect(shapeOf(n)).toEqual(['numbered: {n=7,m=A}Seventh|']);
    n.destroy();
    const one = editorOf(['text: {n=4}|']);
    typeIn(one, '1. First');
    expect(shapeOf(one)).toEqual(['numbered: {n=4}First|']);
    one.destroy();
  });

  it('does nothing after words', () => {
    const after = editorOf(['text: {n=3}So|']);
    typeIn(after, '> not');
    expect(shapeOf(after)).toEqual(['text: {n=3}So> not|']);
    after.destroy();
  });
});

describe('the kind of a paragraph', () => {
  it('is changed from any to any, and nothing else changes', () => {
    const v = editor();
    type(v, 'Sing, goddess');
    expect(kindOf(v.state)).toBe('text');
    for (const kind of ['quote', 'item', 'numbered', 'quote', 'text', 'numbered', 'item', 'text']) {
      setKind(kind)(v.state, v.dispatch, v);
      expect(kindOf(v.state)).toBe(kind);
      expect(v.state.doc.textContent).toBe('Sing, goddess');
      expect(v.state.doc.childCount).toBe(1);
      expect(v.state.doc.firstChild?.type.name).toBe('paragraph');
    }
  });

  it('is changed for the paragraph the cursor is in, and no other', () => {
    const v = editor();
    type(v, 'One');
    v.dispatch(v.state.tr.split(v.state.selection.from));
    type(v, 'Two');
    v.dispatch(v.state.tr.setSelection(TextSelection.atStart(v.state.doc)));
    setKind('quote')(v.state, v.dispatch, v);
    expect(v.state.doc.child(0).attrs.kind).toBe('quote');
    expect(v.state.doc.child(1).type.name).toBe('paragraph');
    expect(v.state.doc.child(1).attrs.kind).toBe('text');
  });
});
