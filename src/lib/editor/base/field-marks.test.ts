import { EditorState, NodeSelection, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { ySyncPlugin, ySyncPluginKey } from 'y-prosemirror';
import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { blockElements } from '$lib/project/model/blocks';
import { bodySchema } from '$lib/project/model/schema';
import { paragraph, readBody } from '$lib/project/model/text';
import type { Inline } from '$lib/api/text';
import {
  insertCitation,
  insertCrossRef,
  insertField,
  toggle,
  toggleKind,
  updateCitation,
} from './commands';
import { fieldMarks, fieldsIn } from './field-marks';

let views: EditorView[] = [];
afterEach(() => {
  for (const view of views) view.destroy();
  views = [];
});

/** An editor of a text that the shared document holds. */
function open(text: Y.XmlFragment): EditorView {
  const view = new EditorView(document.body.appendChild(document.createElement('div')), {
    state: EditorState.create({
      schema: bodySchema,
      plugins: [ySyncPlugin(text), fieldMarks()],
    }),
  });
  views.push(view);
  return view;
}

function textOf(...content: Inline[]): Y.XmlFragment {
  const text = new Y.Doc().getXmlFragment('text');
  text.insert(0, blockElements([paragraph(content)]));
  return text;
}

const words = (text: string): Inline => ({ kind: 'text', text, marks: {} });
const run = (view: EditorView, command: ReturnType<typeof toggle>) =>
  command(view.state, view.dispatch, view);
/** The marks of the first field in an editor. */
const marksIn = (view: EditorView) => {
  let out: string[] = [];
  view.state.doc.descendants((node) => {
    if (node.type.name === 'field') out = node.marks.map((mark) => mark.type.name);
  });
  return out;
};
const said = (text: Y.XmlFragment) => {
  const [block] = readBody(text);
  return block.kind === 'paragraph'
    ? block.content.filter((i) => i.kind === 'field').map((i) => i.marks ?? null)
    : [];
};

describe('the marks of a field', () => {
  it('are said in the shared document where words with a field among them are marked', () => {
    const text = textOf(words('In '), { kind: 'field', says: 'title' }, words('.'));
    const view = open(text);
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 1, 6)));
    run(view, toggle('em'));
    run(view, toggleKind('foreign', 'la'));
    expect(said(text)).toEqual([{ em: true, kind: { name: 'foreign', lang: 'la' } }]);
    // Another who opens the text has them.
    expect(marksIn(open(text)).sort()).toEqual(['em', 'kind']);
    run(view, toggle('em'));
    expect(said(text)).toEqual([{ kind: { name: 'foreign', lang: 'la' } }]);
  });

  it('are those of the words that it is written among', () => {
    const text = textOf({ kind: 'text', text: 'Bold ', marks: { strong: true } });
    const view = open(text);
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 6)));
    insertField({ says: 'name', of: 'chapter' })(view.state, view.dispatch);
    expect(readBody(text)).toMatchObject([
      {
        content: [
          { text: 'Bold ' },
          { kind: 'field', says: 'name', of: 'chapter', marks: { strong: true } },
        ],
      },
    ]);
  });

  it('come and go by what is said, by another or by undo, and the field stays selected', () => {
    const text = textOf({ kind: 'field', says: 'count' });
    const undo = new Y.UndoManager(text, { trackedOrigins: new Set([ySyncPluginKey]) });
    const [view, other] = [open(text), open(text)];
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 1)));
    run(view, toggle('strong'));
    expect(view.state.selection).toBeInstanceOf(NodeSelection);
    expect(marksIn(other)).toEqual(['strong']);
    undo.undo();
    expect([marksIn(view), marksIn(other), said(text)]).toEqual([[], [], [null]]);
  });

  it('a cross-reference has as a field does, where it is marked and where it is put in', () => {
    const text = textOf(
      words('See '),
      { kind: 'crossref', target: 'f1', form: 'full' },
      words('.'),
    );
    const view = open(text);
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 1, 7)));
    run(view, toggle('em'));
    const referred = (from: Y.XmlFragment) => {
      const [block] = readBody(from);
      return block.kind === 'paragraph' ? block.content.filter((i) => i.kind === 'crossref') : [];
    };
    const marked = { kind: 'crossref', target: 'f1', form: 'full', marks: { em: true } };
    expect(referred(text)).toEqual([marked]);
    // Another who opens the text has them, and so has one that is put in beside it.
    const other = open(text);
    other.dispatch(other.state.tr.setSelection(TextSelection.create(other.state.doc, 3)));
    insertCrossRef('f2')(other.state, other.dispatch);
    expect(referred(text)).toEqual([{ ...marked, target: 'f2' }, marked]);
    run(view, toggle('em'));
    expect(readBody(text)).toEqual(
      readBody(
        textOf(
          words('Se'),
          { kind: 'crossref', target: 'f2', form: 'full' },
          words('e '),
          { kind: 'crossref', target: 'f1', form: 'full' },
          words('.'),
        ),
      ),
    );
  });

  it('a citation, a formula and a number at a place have too, and keep them where what they say is changed', () => {
    const items = [{ id: 'nagy' }];
    const text = textOf(
      words('As '),
      { kind: 'citation', items, mode: 'normal' },
      { kind: 'math', tex: 'a^2' },
      { kind: 'place', numbering: 'V', said: { number: '3:16' } },
      words('.'),
    );
    const view = open(text);
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 1, 8)));
    run(view, toggle('em'));
    run(view, toggle('underline'));
    const marks = { em: true, underline: true };
    const things = () => {
      const [block] = readBody(text);
      return block.kind === 'paragraph' ? block.content.filter((i) => i.kind !== 'text') : [];
    };
    const [, formula, number] = things();
    expect(things()).toEqual([
      { kind: 'citation', items, mode: 'normal', marks },
      { kind: 'math', tex: 'a^2', marks },
      { kind: 'place', numbering: 'V', said: { number: '3:16' }, marks },
    ]);
    updateCitation(4, [{ id: 'west' }], 'intext')(view.state, view.dispatch);
    expect(things()).toEqual([
      { kind: 'citation', items: [{ id: 'west' }], mode: 'intext', marks },
      ...[formula, number],
    ]);
    // One that is put in among the words is marked as they are.
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 3)));
    insertCitation([{ id: 'homer' }])(view.state, view.dispatch);
    expect(things()[0]).toEqual({
      kind: 'citation',
      items: [{ id: 'homer' }],
      mode: 'normal',
      marks,
    });
  });

  it('are looked for only where fields stand', () => {
    const view = open(textOf(words('Words '), { kind: 'field', says: 'page' }));
    expect(fieldsIn(view.state.doc)).toBe(1);
    expect(fieldsIn(open(textOf(words('Words'))).state.doc)).toBe(0);
  });
});
