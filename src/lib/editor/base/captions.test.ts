import { Fragment, Slice, type Node } from 'prosemirror-model';
import { EditorState, NodeSelection, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import { field } from '$lib/project/model/text';
import type { Inline } from '$lib/api/text';
import { bodySchema } from '$lib/project/model/schema';
import { bodyPlugins } from '../plugins';
import { dragOver } from '../testing';
import {
  captionsAsBegun,
  groupAt,
  hasCaptionAt,
  leaveCaption,
  setCaption,
  setShortCaption,
  shortCaptionAt,
} from './captions';
import { insertEquation, insertFigure, setKind } from './commands';
import { enterKey } from './keys';
import type { Captioned } from '$lib/project/model/captions';

/** Captions in an editor of a text (`captions.ts`), with all that such an editor has. */

let view: EditorView | undefined;
afterEach(() => {
  view?.destroy();
  view = undefined;
  said = usual;
  document.body.innerHTML = '';
});

const words = (text: string): Inline => ({ kind: 'text', text, marks: {} });
const count = field({ says: 'count' })!;
/** What a document says that captions begin with: tables have none. */
const usual = (of: Captioned): Inline[] =>
  of === 'figure'
    ? [words('Figure '), count, words('. ')]
    : of === 'equation'
      ? [words('('), count, words(')')]
      : [];

let said = usual;

const { paragraph, figure, equation, row, tabular, table, table_row, table_cell } =
  bodySchema.nodes;
const p = (text: string, kind = 'text') =>
  paragraph.create({ kind }, text ? bodySchema.text(text) : undefined);
const fig = (id: string) =>
  figure.create({ id, file: id.repeat(64).slice(0, 64), extension: 'png', name: '' });
const eq = (id: string) => equation.create({ id, tex: 'a = b' });
const tab = (id: string) =>
  tabular.create({ id }, [
    table.create(null, [table_row.create(null, [table_cell.create(null, p('x'))])]),
  ]);

function editor(...blocks: Node[]): EditorView {
  const plugins = bodyPlugins(bodySchema, {
    undo: () => {},
    redo: () => {},
    captionBegins: (of) => said(of),
  });
  view = new EditorView(document.body.appendChild(document.createElement('div')), {
    state: EditorState.create({ doc: bodySchema.node('doc', null, blocks), plugins }),
  });
  return view;
}

/** What stands in the text: a thing by its id, a caption in brackets, a row in square ones. */
const nameOf = (n: Node): string => {
  if (n.type.name === 'row') return `[${n.content.content.map(nameOf).join(' ')}]`;
  if (n.type.name !== 'paragraph') return n.attrs.id;
  let said = '';
  n.forEach((i) => (said += i.isText ? i.text : '#'));
  return n.attrs.kind === 'text' ? `p:${said}` : `(${said})`;
};
const shape = (v: EditorView) => v.state.doc.content.content.map(nameOf).join(' ');
const at = (v: EditorView, id: string) => {
  let found = -1;
  v.state.doc.descendants((n, pos) => {
    if (n.attrs.id === id) found = pos;
  });
  return found;
};
const select = (v: EditorView, id: string) =>
  v.dispatch(v.state.tr.setSelection(NodeSelection.create(v.state.doc, at(v, id))));
const cursorAtEnd = (v: EditorView, text: string) => {
  let to = -1;
  v.state.doc.descendants((n, pos) => {
    if (n.isTextblock && n.textContent === text) to = pos + 1 + n.content.size;
  });
  v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, to)));
};

describe('what is put in', () => {
  it('gets the caption that the document begins one with, and the cursor is in it', () => {
    const v = editor(p('Before'));
    insertFigure({ hash: 'a'.repeat(64), extension: 'png', name: '' })(v.state, v.dispatch);
    v.dispatch(v.state.tr.insertText('A vase'));
    expect(shape(v)).toMatch(/^p:Before \S+ \(Figure #\. A vase\)$/);
    // An equation goes after both, and is itself what is written next.
    insertEquation(v.state, v.dispatch);
    expect(shape(v)).toMatch(/^p:Before \S+ \(Figure #\. A vase\) \S+ \(\(#\)\)$/);
    expect((v.state.selection as NodeSelection).node.type.name).toBe('equation');
  });

  it('begins with the kind of words that the document says, and what is written goes on without it', () => {
    const marks = { kind: { name: 'caption-number', lang: '' } };
    const v = editor(p('Before'));
    said = () => [{ ...words('Figure '), marks }, field({ says: 'count', marks })!, words(' ')];
    insertFigure({ hash: 'a'.repeat(64), extension: 'png', name: '' })(v.state, v.dispatch);
    expect(captionsAsBegun(v.state, v.state.doc.child(0).nodeSize)).toBe(true);
    v.dispatch(v.state.tr.insertText('A vase'));
    const caption = v.state.doc.child(2);
    const kinds = caption.content.content.map((n) => n.marks[0]?.attrs.name ?? '');
    expect(kinds).toEqual(['caption-number', 'caption-number', '']);
    expect(caption.child(1).attrs.marks).toEqual(marks);
    expect(caption.child(2).text).toBe(' A vase');
  });

  it('never parts a table from its caption', () => {
    const v = editor(p('The poems', 'table-caption'), tab('t'), p('After'));
    cursorAtEnd(v, 'The poems');
    insertFigure({ hash: 'a'.repeat(64), extension: 'png', name: '' })(v.state, v.dispatch);
    expect(shape(v)).toMatch(/^\(The poems\) t \S+ \(Figure #\. \) p:After$/);
  });

  it('never parts an image from its caption, wherever in that the cursor is', () => {
    const v = editor(fig('a'), p('A vase', 'caption'), p('After'));
    // Before its first letter, right after the image.
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 2)));
    said = () => [];
    insertFigure({ hash: 'a'.repeat(64), extension: 'png', name: '' })(v.state, v.dispatch);
    expect(shape(v)).toMatch(/^a \(A vase\) \S+ p:After$/);
  });
});

describe('the switch', () => {
  it('gives a caption with the cursor in it, and takes away all there are', () => {
    const v = editor(fig('a'), p('After'));
    expect(hasCaptionAt(v.state, 0)).toBe(false);
    expect(setCaption(0, true)(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('a (Figure #. ) p:After');
    expect(captionsAsBegun(v.state, 0)).toBe(true);
    v.dispatch(v.state.tr.insertText('A vase'));
    expect(shape(v)).toBe('a (Figure #. A vase) p:After');
    expect(captionsAsBegun(v.state, 0)).toBe(false);
    // What is as it is asked to be is not done.
    expect(setCaption(0, true)(v.state, v.dispatch)).toBe(false);
    expect(setCaption(0, false)(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('a p:After');
    expect((v.state.selection as NodeSelection).node.attrs.id).toBe('a');
  });

  it('puts that of a table before it, empty where the document says nothing', () => {
    const v = editor(p('Before'), tab('t'));
    setCaption(at(v, 't'), true)(v.state, v.dispatch);
    expect(shape(v)).toBe('p:Before () t');
    expect(v.state.selection.$from.parent.attrs.kind).toBe('table-caption');
  });

  it('is of the one thing in a row', () => {
    const v = editor(row.create(null, [fig('a'), p('A', 'caption'), fig('b')]));
    setCaption(at(v, 'b'), true)(v.state, v.dispatch);
    expect(shape(v)).toBe('[a (A) b (Figure #. )]');
    setCaption(at(v, 'a'), false)(v.state, v.dispatch);
    expect(shape(v)).toBe('[a b (Figure #. )]');
  });
});

describe('what a list has for a caption', () => {
  const press = (v: EditorView, pos: number, words: string) =>
    setShortCaption(pos, words)(v.state, v.dispatch);

  it('is said of the one with a count in it, and the image stays selected', () => {
    const count = bodySchema.nodes.field.create({ says: 'count' });
    const caption = paragraph.create({ kind: 'caption' }, [bodySchema.text('Plate '), count]);
    const v = editor(
      fig('a'),
      p('A museum', 'caption'),
      caption,
      p('T', 'table-caption'),
      tab('t'),
    );
    select(v, 'a');
    expect(press(v, 0, ' A vase ')).toBe(true);
    expect(v.state.doc.content.content.map((n) => n.attrs.short ?? '')).toEqual([
      '',
      '',
      'A vase',
      '',
      '',
    ]);
    expect((v.state.selection as NodeSelection).node.attrs.id).toBe('a');
    expect(shortCaptionAt(v.state, 0)).toBe('A vase');
    // The same again is no change, and with no words it is said no more.
    expect(press(v, 0, 'A vase')).toBe(false);
    expect(press(v, 0, '')).toBe(true);
    expect(shortCaptionAt(v.state, 0)).toBe('');
    // Of a table with no count, the caption before it; and none where there is no caption.
    press(v, at(v, 't'), 'Rows');
    expect(shortCaptionAt(v.state, at(v, 't'))).toBe('Rows');
    expect(press(editor(fig('a')), 0, 'A vase')).toBe(false);
  });

  it('goes along where the image is copied, stays with the first part of a caption, and goes with the kind', () => {
    const v = editor(fig('a'), p('A vase', 'caption'));
    press(v, 0, 'Vase');
    select(v, 'a');
    const { slice } = v.serializeForClipboard(v.state.selection.content());
    expect(slice.content.child(1).attrs.short).toBe('Vase');
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 4)));
    enterKey(v.state, v.dispatch);
    const said = () => v.state.doc.content.content.map((n) => n.attrs.short ?? null);
    expect(said()).toEqual([null, 'Vase', null]);
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 2)));
    setKind('plate-caption', [{ id: 'plate-caption', basedOn: 'caption' }])(v.state, v.dispatch);
    expect(said()).toEqual([null, 'Vase', null]);
    setKind('quote')(v.state, v.dispatch);
    expect(said()).toEqual([null, null, null]);
  });
});

describe('the captions of a thing', () => {
  const blocks = () => [
    p('One'),
    fig('a'),
    p('A vase', 'caption'),
    p('The museum', 'caption'),
    p('Of the next', 'table-caption'),
    tab('t'),
    p('Two'),
  ];

  it('are those that stand after an image and before a table', () => {
    const v = editor(...blocks());
    const of = (id: string) => groupAt(v.state, at(v, id))!.nodes.map((n) => n.textContent);
    expect(of('a')).toEqual(['', 'A vase', 'The museum']);
    expect(of('t')).toEqual(['Of the next', 'x']);
  });

  it('are copied with it', () => {
    const v = editor(...blocks());
    select(v, 'a');
    const { slice } = v.serializeForClipboard(v.state.selection.content());
    expect(slice.content.content.map((n) => n.textContent)).toEqual(['', 'A vase', 'The museum']);
  });

  it('go with it where it is cut', () => {
    const v = editor(...blocks());
    select(v, 'a');
    v.dispatch(v.state.tr.deleteSelection().setMeta('uiEvent', 'cut'));
    expect(shape(v)).toBe('p:One (Of the next) t p:Two');
  });

  /** Drags the thing of an id to a place in the text. */
  const drag = (v: EditorView, id: string, to: number, ctrlKey = false) =>
    dragOver(v, v.nodeDOM(at(v, id)) as HTMLElement, v, to, ctrlKey);
  const end = (v: EditorView) => v.state.doc.content.size;
  const pictures = () => [fig('a'), p('A', 'caption'), fig('b'), p('B', 'caption'), p('Last')];

  it('go with it where it is dragged, whatever is selected', () => {
    const v = editor(...blocks());
    select(v, 't');
    drag(v, 't', 0);
    expect(shape(v)).toBe('(Of the next) t p:One a (A vase) (The museum) p:Two');
    cursorAtEnd(v, 'Two');
    drag(v, 'a', end(v));
    expect(shape(v)).toBe('(Of the next) t p:One p:Two a (A vase) (The museum)');
    expect((v.state.selection as NodeSelection).node.attrs.id).toBe('a');
    // Another is selected than the one that is dragged.
    const w = editor(...pictures());
    select(w, 'a');
    drag(w, 'b', end(w));
    expect(shape(w)).toBe('a (A) p:Last b (B)');
  });

  it('are not parted from it by what is dragged there, nor by itself', () => {
    const v = editor(fig('a'), p('A', 'caption'), p('One'), fig('b'), p('B', 'caption'));
    select(v, 'b');
    // The place right after the image, and before its caption.
    drag(v, 'b', 1);
    expect(shape(v)).toBe('a (A) b (B) p:One');
    drag(v, 'a', 1);
    expect(shape(v)).toBe('a (A) b (B) p:One');
    const w = editor(p('T', 'table-caption'), tab('t'), p('One'), fig('b'), p('B', 'caption'));
    drag(w, 'b', at(w, 't'));
    expect(shape(w)).toBe('(T) t b (B) p:One');
  });

  it.each([2, 4, 8])(
    'are not taken over by an image that is pasted with the cursor in them, at %s',
    (cursor) => {
      const v = editor(fig('a'), p('A vase', 'caption'), p('After'));
      v.setProps({ handleScrollToSelection: () => true });
      v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, cursor)));
      const slice = new Slice(Fragment.from([fig('b'), p('B', 'caption')]), 0, 0);
      const { innerHTML } = v.serializeForClipboard(slice).dom;
      v.pasteHTML(innerHTML, new Event('paste') as ClipboardEvent);
      expect(shape(v)).toBe('a (A vase) b (B) p:After');
      expect(v.state.selection.$from.parent.textContent).toBe('After');
    },
  );

  it('are copied with it where it is dragged with Ctrl', () => {
    const v = editor(...pictures());
    drag(v, 'b', end(v), true);
    expect(shape(v)).toMatch(/^a \(A\) b \(B\) p:Last \S+ \(B\)$/);
  });

  it.each([
    ['a', 'p:One b (B) p:Two', 'p:One b (B) p:Two a (A)'],
    ['b', 'p:One a (A) p:Two', 'p:One a (A) p:Two b (B)'],
  ])(
    'go with it out of a row of two, of which the other stands by itself then: %s',
    (id, cut, dropped) => {
      const two = row.create(null, [fig('a'), p('A', 'caption'), fig('b'), p('B', 'caption')]);
      const v = editor(p('One'), two, p('Two'));
      select(v, id);
      v.dispatch(v.state.tr.deleteSelection().setMeta('uiEvent', 'cut'));
      expect(shape(v)).toBe(cut);
      v.destroy();
      const w = editor(p('One'), two, p('Two'));
      drag(w, id, end(w));
      expect(shape(w)).toBe(dropped);
    },
  );

  it('are deleted with it, by the keys', () => {
    const v = editor(...blocks());
    select(v, 't');
    const press = new KeyboardEvent('keydown', { key: 'Backspace' });
    expect(v.someProp('handleKeyDown', (f) => f(v, press))).toBe(true);
    expect(shape(v)).toBe('p:One a (A vase) (The museum) p:Two');
  });

  it('are left by Enter at the end, for the text after what they are of', () => {
    const v = editor(
      row.create(null, [
        p('Of the table', 'table-caption'),
        tab('t'),
        eq('e'),
        p('(1)', 'caption'),
      ]),
      fig('a'),
      p('A vase', 'caption'),
      p('The museum', 'caption'),
      p(''),
    );
    // Not from within it, where Enter makes a paragraph.
    cursorAtEnd(v, 'A vase');
    v.dispatch(
      v.state.tr.setSelection(TextSelection.create(v.state.doc, v.state.selection.from - 2)),
    );
    expect(leaveCaption(v.state, v.dispatch)).toBe(false);
    // The paragraph that stands empty there is the one.
    cursorAtEnd(v, 'A vase');
    expect(leaveCaption(v.state, v.dispatch)).toBe(true);
    expect(v.state.doc.childCount).toBe(5);
    expect(v.state.selection.$from.index(0)).toBe(4);
    // Out of a row.
    cursorAtEnd(v, 'Of the table');
    expect(leaveCaption(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('[(Of the table) t e ((1))] p: a (A vase) (The museum) p:');
    expect(v.state.selection.$from.index(0)).toBe(1);
  });
});

describe('Backspace and Delete at a thing with no text', () => {
  const press = (v: EditorView, key: string) =>
    v.someProp('handleKeyDown', (f) => f(v, new KeyboardEvent('keydown', { key })));
  const cursorAtStart = (v: EditorView, text: string) => {
    cursorAtEnd(v, text);
    v.dispatch(
      v.state.tr.setSelection(TextSelection.create(v.state.doc, v.state.selection.$from.start())),
    );
  };
  const selected = (v: EditorView) => (v.state.selection as NodeSelection).node?.attrs.id;

  it('select it, and the next one takes it away', () => {
    for (const [key, one, there] of [
      ['Backspace', cursorAtStart, 'After'],
      ['Delete', cursorAtEnd, 'Before'],
    ] as const) {
      for (const thing of [fig('a'), eq('a')]) {
        const v = editor(p('Before'), thing, p('After'));
        one(v, there);
        press(v, key);
        expect([shape(v), selected(v)]).toEqual(['p:Before a p:After', 'a']);
        press(v, key);
        expect(shape(v)).toBe('p:Before p:After');
        v.destroy();
      }
    }
  });

  it('select it from its caption too, and take away an empty paragraph beside it', () => {
    const v = editor(fig('a'), p('A vase', 'caption'), p('After'));
    cursorAtStart(v, 'A vase');
    press(v, 'Backspace');
    expect([shape(v), selected(v)]).toEqual(['a (A vase) p:After', 'a']);
    const empty = editor(p('Before'), fig('a'), p(''));
    cursorAtEnd(empty, '');
    press(empty, 'Backspace');
    expect([shape(empty), selected(empty)]).toEqual(['p:Before a', 'a']);
  });

  it('take no image away out of a row', () => {
    const v = editor(p('Before'), row.create(null, [fig('a'), fig('b')]), p('After'));
    cursorAtStart(v, 'After');
    press(v, 'Backspace');
    expect(shape(v)).toBe('p:Before [a b] p:After');
    cursorAtEnd(v, 'Before');
    press(v, 'Delete');
    expect(shape(v)).toBe('p:Before [a b] p:After');
  });
});
