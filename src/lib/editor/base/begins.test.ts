import type { Node } from 'prosemirror-model';
import { EditorState, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import type { Inline } from '$lib/api/text';
import { bodySchema } from '$lib/project/model/schema';
import { field } from '$lib/project/model/text';
import { runToText } from '../brackets';
import { bodyPlugins } from '../plugins';
import { setKind } from './commands';

/** What paragraphs of a kind begin with, in an editor of a text (`begins.ts`). */

const marks = { kind: { name: 'term', lang: '' } };
const words = (text: string): Inline => ({ kind: 'text', text, marks: {} });
const label = (text: string): Inline[] => [
  { kind: 'text', text: `${text} `, marks },
  { ...field({ says: 'count' })!, marks } as Inline,
  { kind: 'text', text: '.', marks },
  words(' '),
];
const OWN = [
  { id: 'theorem', name: 'Theorem', basedOn: 'text' },
  { id: 'lemma', name: 'Lemma', basedOn: 'text' },
];
const SAID: Record<string, Inline[]> = { theorem: label('Theorem'), lemma: label('Lemma') };

let view: EditorView | undefined;
afterEach(() => {
  view?.destroy();
  view = undefined;
  document.body.innerHTML = '';
});

const { paragraph, linemark } = bodySchema.nodes;
const p = (text: string) => paragraph.create(null, text ? bodySchema.text(text) : undefined);

function editor(...blocks: Node[]): EditorView {
  const plugins = bodyPlugins(bodySchema, {
    undo: () => {},
    redo: () => {},
    passageKinds: () => OWN,
    kindBegins: (kind) => SAID[kind] ?? [],
    kindKeys: () => ({ '1': 'theorem' }),
  });
  view = new EditorView(document.body.appendChild(document.createElement('div')), {
    state: EditorState.create({ doc: bodySchema.node('doc', null, blocks), plugins }),
  });
  return view;
}
/** Each paragraph by its kind and its words, a field as `#`, with its id where it has one. */
const shape = (v: EditorView) =>
  v.state.doc.content.content.map((one) => {
    let said = '';
    one.forEach((i) => {
      said += i.isText ? i.text : i.type === linemark ? '' : `#${i.attrs.id ?? ''}`;
    });
    return `${one.attrs.kind}: ${said}`;
  });
const select = (v: EditorView, from: number, to = from) =>
  v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, from, to)));
const give = (v: EditorView, kind: string) => setKind(kind, OWN)(v.state, v.dispatch);
const write = (v: EditorView, text: string) => v.dispatch(v.state.tr.insertText(text));
const key = (v: EditorView, name: string) =>
  v.someProp('handleKeyDown', (f) => f(v, new KeyboardEvent('keydown', { key: name })));

describe('what a paragraph of a kind begins with', () => {
  it('is put in where it is given the kind, with the cursor after it, and goes when it is given another', () => {
    const v = editor(p(''));
    select(v, 1);
    give(v, 'theorem');
    write(v, 'All is water');
    expect(shape(v)).toEqual(['theorem: Theorem #. All is water']);
    // What is written after it is of no kind of words.
    expect(v.state.doc.firstChild!.lastChild!.marks).toEqual([]);
    give(v, 'lemma');
    expect(shape(v)).toEqual(['lemma: Lemma #. All is water']);
    give(v, 'text');
    expect(shape(v)).toEqual(['text: All is water']);
  });

  it('stays where it was changed, and is not put in twice', () => {
    const v = editor(p('All is water'));
    select(v, 1);
    give(v, 'theorem');
    give(v, 'theorem');
    expect(shape(v)).toEqual(['theorem: Theorem #. All is water']);
    select(v, 1, 8);
    write(v, 'Claim');
    give(v, 'text');
    expect(shape(v)).toEqual(['text: Claim #. All is water']);
  });

  it('goes also where the space after it is gone, and stands after the mark of a line', () => {
    const v = editor(paragraph.create(null, [linemark.create({ number: '7' })]));
    select(v, 2);
    give(v, 'theorem');
    expect(v.state.doc.firstChild!.firstChild!.type).toBe(linemark);
    const end = v.state.selection.from;
    v.dispatch(v.state.tr.delete(end - 1, end));
    expect(shape(v)).toEqual(['theorem: Theorem #.']);
    give(v, 'text');
    expect(shape(v)).toEqual(['text: ']);
  });

  it('is not given by Enter, and is when the kind is given again', () => {
    const v = editor(p('One'));
    select(v, 4);
    give(v, 'theorem');
    key(v, 'Enter');
    write(v, 'Two');
    expect(shape(v)).toEqual(['theorem: Theorem #. One', 'theorem: Two']);
    give(v, 'theorem');
    expect(shape(v)[1]).toBe('theorem: Theorem #. Two');
  });

  it('is given to every paragraph selected, and taken from a run that is made text', () => {
    const v = editor(p('One'), p('Two'));
    select(v, 1, 8);
    give(v, 'theorem');
    expect(shape(v)).toEqual(['theorem: Theorem #. One', 'theorem: Theorem #. Two']);
    runToText(0, OWN)(v.state, v.dispatch);
    expect(shape(v)).toEqual(['text: One', 'text: Two']);
  });

  it('keeps a count that words refer to: as that of the new kind, or as it stands where that has none', () => {
    const v = editor(p('One'));
    select(v, 1);
    give(v, 'theorem');
    v.state.doc.descendants((node, pos) => {
      if (node.type.name === 'field')
        v.dispatch(
          v.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, id: 'c1' }, node.marks),
        );
    });
    give(v, 'lemma');
    expect(shape(v)).toEqual(['lemma: Lemma #c1. One']);
    give(v, 'text');
    expect(shape(v)).toEqual(['text: Lemma #c1. One']);
  });
});
