import type { Node } from 'prosemirror-model';
import { EditorState, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import type { Inline } from '$lib/api/text';
import type { Captioned } from '$lib/project/model/captions';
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
  { id: 'small', name: 'Small caption', basedOn: 'caption' },
  { id: 'map', name: 'Map', basedOn: 'caption' },
];
const SAID: Record<string, Inline[]> = {
  theorem: label('Theorem'),
  lemma: label('Lemma'),
  map: label('Map'),
  // What was once said of the kinds of captions, and is not read.
  caption: label('Once'),
  'table-caption': label('Once'),
};
/** What the document says of captions: the number of an equation stands alone. */
const CAPTIONS: Record<Captioned, Inline[]> = {
  figure: label('Figure'),
  table: label('Table'),
  equation: [words('('), field({ says: 'count' })!, words(')')],
};

let view: EditorView | undefined;
afterEach(() => {
  view?.destroy();
  view = undefined;
  document.body.innerHTML = '';
});

const { paragraph, linemark, figure, equation, tabular, table, table_row, table_cell } =
  bodySchema.nodes;
const p = (text: string, kind = 'text') =>
  paragraph.create({ kind }, text ? bodySchema.text(text) : undefined);
const fig = () => figure.create({ id: 'f', file: 'f'.repeat(64), extension: 'png', name: '' });
const eq = () => equation.create({ id: 'e', tex: 'a = b' });
const tab = () =>
  tabular.create({ id: 't' }, [
    table.create(null, [table_row.create(null, [table_cell.create(null, p('x'))])]),
  ]);

function editor(...blocks: Node[]): EditorView {
  const plugins = bodyPlugins(bodySchema, {
    undo: () => {},
    redo: () => {},
    passageKinds: () => OWN,
    kindBegins: (kind) => SAID[kind] ?? [],
    captionBegins: (of) => CAPTIONS[of],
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
    if (one.type !== paragraph) return one.type.name;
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

describe('what a caption begins with that is given its kind by hand', () => {
  /** Gives a kind to the paragraph in which some words stand. */
  const giveTo = (v: EditorView, text: string, kind: string) => {
    v.state.doc.forEach((one, pos) => {
      if (one.type === paragraph && one.textContent.includes(text)) select(v, pos + 1);
    });
    give(v, kind);
  };

  it('is what the document says of what it stands at, and goes again with the kind', () => {
    const v = editor(fig(), p('Harbour'), eq(), p('Law'), p('Ships'), tab());
    giveTo(v, 'Harbour', 'caption');
    giveTo(v, 'Law', 'caption');
    giveTo(v, 'Ships', 'table-caption');
    expect(shape(v)).toEqual([
      'figure',
      'caption: Figure #. Harbour',
      'equation',
      'caption: (#) Law',
      'table-caption: Table #. Ships',
      'tabular',
    ]);
    for (const words of ['Harbour', 'Law', 'Ships']) giveTo(v, words, 'text');
    expect(shape(v)).toEqual([
      ...['figure', 'text: Harbour', 'equation', 'text: Law', 'text: Ships', 'tabular'],
    ]);
  });

  it('is that of an image, or of a table, where it stands at nothing', () => {
    const v = editor(p('One'), p('Two'));
    giveTo(v, 'One', 'caption');
    giveTo(v, 'Two', 'table-caption');
    expect(shape(v)).toEqual(['caption: Figure #. One', 'table-caption: Table #. Two']);
  });

  it('is not put in where there is a number already: in the caption, or in another of the same', () => {
    const typed = [bodySchema.text('Map '), bodySchema.nodes.field.create({ says: 'count' })];
    const v = editor(fig(), p('Harbour'), p('Source'), fig(), paragraph.create(null, typed));
    select(v, 3, v.state.doc.child(0).nodeSize + 12);
    give(v, 'caption');
    giveTo(v, 'Map', 'caption');
    expect(shape(v)).toEqual([
      ...['figure', 'caption: Figure #. Harbour', 'caption: Source'],
      ...['figure', 'caption: Map #'],
    ]);
  });

  it('stays where a caption becomes one of a kind that says nothing of it, and is that of the kind where it does', () => {
    const v = editor(fig(), p('Harbour'));
    giveTo(v, 'Harbour', 'caption');
    giveTo(v, 'Harbour', 'small');
    expect(shape(v)[1]).toBe('small: Figure #. Harbour');
    giveTo(v, 'Harbour', 'caption');
    giveTo(v, 'Harbour', 'map');
    expect(shape(v)[1]).toBe('map: Map #. Harbour');
  });
});
