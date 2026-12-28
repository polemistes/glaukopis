import { describe, expect, it } from 'vitest';
import type { Block, Inline } from '$lib/api/text';
import { cleanType } from '$lib/project/model/changing/held-types';
import { Project } from '$lib/project/model/project.svelte';
import { formOf } from '$lib/project/model/form';
import { inlineText, paragraph, readBody } from '$lib/project/model/text';
import { writeBody } from '$lib/project/model/blocks';
import { PROJECT } from '$lib/project/model/types';
import {
  addCaptions,
  beginCaptionsAnew,
  canAddCaptions,
  canUpdateCaptions,
  captionBegins,
  captionsAsNow,
  newCaption,
  updateCaptions,
  wordsOfFields,
  wordsWithFields,
} from './captions';
import { sayDesignIn } from './designs';
import { designOfType, typeOf } from './typed';

/** What a caption begins with, and captions given to a whole document (`captions.ts`). */

const BEGINS = {
  figure: { text: '@figure {count}.' },
  table: { text: '@table {number-chapter}.{count}:', kind: '' },
  equation: { kind: 'term' },
};

function document(captions: object = BEGINS): Project {
  const p = new Project(null);
  p.begin('The sea');
  const type = cleanType({ id: 'essay', name: 'Essay' })!;
  p.holdType(PROJECT, { type, design: { captions } } as never);
  return p;
}
const figure = (id: string): Block => ({
  kind: 'figure',
  id,
  file: 'f',
  extension: 'png',
  name: '',
  alt: '',
  width: 100,
});
const table = (id: string, content: Block[] = []): Block => ({
  kind: 'table',
  id,
  rows: [[{ content, colspan: 1, rowspan: 1, header: false }]],
  width: 0,
});
const equation = (id: string): Block => ({ kind: 'equation', id, tex: 'a = b' });
const said = (text: string, kind: string) =>
  paragraph(text ? [{ kind: 'text', text, marks: {} }] : [], kind);

const write = (p: Project, element: string, ...blocks: Block[]) =>
  p.transact(() => writeBody(p.fragment(element, 'body')!, blocks));
/** What stands in a text: a thing by its id, a paragraph by its kind and what it says, each field as `#`. */
const told = (blocks: Block[]): string[] =>
  blocks.flatMap((b): string[] =>
    b.kind === 'paragraph'
      ? [
          `${b.name}: ${b.content.map((i) => (i.kind === 'field' ? '#' : inlineText([i]))).join('')}`,
        ]
      : b.kind === 'row'
        ? ['row', ...told(b.items)]
        : b.kind === 'parallel'
          ? [...told(b.left), ...told(b.right)]
          : 'id' in b
            ? [b.id]
            : [],
  );
const textOf = (p: Project, element: string) => told(readBody(p.fragment(element, 'body')!));

describe('what a caption begins with', () => {
  it('is words with fields, its words in the language of the document', () => {
    const p = document();
    const text = (text: string) => ({ kind: 'text', text, marks: {} });
    expect(captionBegins(p, PROJECT, 'figure')).toEqual([
      text('Figure '),
      { kind: 'field', says: 'count' },
      text('. '),
    ]);
    p.setDocument(PROJECT, { language: 'nb' });
    expect(captionBegins(p, PROJECT, 'table')).toEqual([
      text('Tabell '),
      { kind: 'field', says: 'number', of: 'chapter' },
      text('.'),
      { kind: 'field', says: 'count' },
      text(': '),
    ]);
    // Of which the design says no words.
    expect(captionBegins(p, PROJECT, 'equation')).toEqual([]);
  });

  it('is with a type of a journal or a publisher what it is with the type that it is based on', () => {
    const p = new Project(null);
    p.begin('The sea');
    const begins = (id: string) => {
      p.holdType(PROJECT, { type: cleanType(typeOf(id))!, design: designOfType(id) } as never);
      return captionBegins(p, PROJECT, 'figure')
        .map((one) =>
          one.kind === 'text' ? one.text : one.kind === 'field' ? one.says + (one.after ?? '') : '',
        )
        .join('|');
    };
    expect(begins('article')).toBe('Figure |count|.|\u2002');
    expect(begins('classical-quarterly')).toBe('Figure |count|.|\u2002');
    expect(begins('book')).toBe('Figure |number.|count|\u2002');
    // The pages of a manuscript number no chapters.
    expect(begins('brill-books')).toBe('Figure |count|\u2002');
  });

  it('is what the document says otherwise, where it does', () => {
    const p = document();
    sayDesignIn(p, PROJECT, { 'captions/figure': { text: 'Plate {count-i}' } });
    expect(captionBegins(p, PROJECT, 'figure')).toEqual([
      { kind: 'text', text: 'Plate ', marks: {} },
      { kind: 'field', says: 'count', written: 'i' },
      { kind: 'text', text: ' ', marks: {} },
    ]);
    // With the words that go with a field, which are printed only where it says something.
    const words = '{number-chapter||.}{count| no. |}';
    expect(wordsWithFields(words, 'en')).toEqual([
      { kind: 'field', says: 'number', of: 'chapter', after: '.' },
      { kind: 'field', says: 'count', before: ' no. ' },
    ]);
    expect(wordsOfFields(wordsWithFields(words, 'en'))).toBe(words);
    sayDesignIn(p, PROJECT, { 'captions/figure': { text: '' } });
    expect(captionBegins(p, PROJECT, 'figure')).toEqual([]);
  });

  it('is of the kind of words that the design says, with a space after it that is of none', () => {
    const p = document();
    const marks = { kind: { name: 'caption-number', lang: '' } };
    sayDesignIn(p, PROJECT, { 'captions/figure': { kind: 'caption-number' } });
    expect(captionBegins(p, PROJECT, 'figure')).toEqual([
      { kind: 'text', text: 'Figure ', marks },
      { kind: 'field', says: 'count', marks },
      { kind: 'text', text: '.', marks },
      { kind: 'text', text: ' ', marks: {} },
    ]);
    // It is written so, and known again as what the document began it with.
    write(p, PROJECT, figure('a'));
    addCaptions(p, PROJECT);
    const was = captionsAsNow(p, PROJECT);
    sayDesignIn(p, PROJECT, { 'captions/figure': { text: 'Plate {count}', kind: '' } });
    beginCaptionsAnew(p, PROJECT, was);
    expect(textOf(p, PROJECT)).toEqual(['a', 'caption: Plate # ']);
  });

  it('has what is no field as it is written', () => {
    expect(wordsWithFields('{author}, {nothing} and { x', 'en')).toEqual([
      { kind: 'field', says: 'author' },
      { kind: 'text', text: ', {nothing} and { x', marks: {} },
    ]);
  });
});

describe('Add captions', () => {
  it('gives one to each image, table and equation that has none, where the design says how it begins', () => {
    const p = document();
    const part = p.addChild(PROJECT, { title: 'The tides' })!;
    const left = p.addChild(PROJECT, { title: 'Left out' })!;
    write(p, PROJECT, figure('a'), said('Mine', 'caption'), figure('b'), equation('e'));
    write(
      p,
      part,
      { kind: 'row', items: [figure('c'), table('t', [])] },
      { kind: 'parallel', left: [figure('d')], right: [said('x', 'text')] },
      said('Mine too', 'table-caption'),
      table('u', []),
    );
    write(p, left, figure('f'));
    p.setExcluded(left, true);
    p.checkpoint();
    expect(canAddCaptions(p, PROJECT)).toBe(true);
    addCaptions(p, PROJECT);
    // One that is there gets what it lacks, before the words that are in it.
    expect(textOf(p, PROJECT)).toEqual([
      'a',
      'caption: Figure #. Mine',
      'b',
      'caption: Figure #. ',
      'e',
    ]);
    expect(textOf(p, part)).toEqual([
      'row',
      'c',
      'caption: Figure #. ',
      'table-caption: Table #.#: ',
      't',
      'd',
      'caption: Figure #. ',
      'text: x',
      'table-caption: Table #.#: Mine too',
      'u',
    ]);
    // What is no part of the document is left.
    expect(textOf(p, left)).toEqual(['f']);
    // What the document says nothing of is not waited for.
    expect(canAddCaptions(p, PROJECT)).toBe(false);
    p.undo();
    expect(textOf(p, PROJECT)).toEqual(['a', 'caption: Mine', 'b', 'e']);
    expect(textOf(p, part)[1]).toBe('c');
    expect(canAddCaptions(p, PROJECT)).toBe(true);
  });

  it('puts the number before what a caption says already, and changes nothing that was written', () => {
    const p = document({ ...BEGINS, equation: { text: '({count})' } });
    const italic: Inline = { kind: 'text', text: 'Prices', marks: { em: {} } };
    const counted = newCaption(p, PROJECT, 'table');
    write(
      p,
      PROJECT,
      said('Table 3: Prices', 'table-caption'),
      table('t'),
      paragraph([italic, { kind: 'text', text: ' in Oslo', marks: {} }], 'table-caption'),
      table('u'),
      { ...counted, content: [...counted.content, italic] },
      table('v'),
      said('', 'caption'),
      equation('e'),
      said('The first law', 'caption'),
      equation('f'),
      said('The second', 'caption'),
      said('Source: the archive', 'caption'),
    );
    p.checkpoint();
    const was = textOf(p, PROJECT);
    addCaptions(p, PROJECT);
    p.checkpoint();
    expect(textOf(p, PROJECT)).toEqual([
      'table-caption: Table #.#: Table 3: Prices',
      't',
      'table-caption: Table #.#: Prices in Oslo',
      'u',
      'table-caption: Table #.#: Prices',
      'v',
      'caption: ',
      'e',
      'caption: (#) The first law',
      'f',
      'caption: (#) The second',
      'caption: Source: the archive',
    ]);
    const [, , marked] = readBody(p.fragment(PROJECT, 'body')!);
    expect(marked.kind === 'paragraph' && marked.content.slice(-3)).toEqual([
      { kind: 'text', text: ': ', marks: {} },
      italic,
      { kind: 'text', text: ' in Oslo', marks: {} },
    ]);
    // There is nothing more to add, and it is one step back.
    expect(canAddCaptions(p, PROJECT)).toBe(false);
    p.undo();
    expect(textOf(p, PROJECT)).toEqual(was);
  });

  it('leaves a caption as it is where the document begins them without a number', () => {
    const p = document({ figure: { text: 'Plate.' } });
    write(p, PROJECT, figure('a'), said('Mine', 'caption'));
    expect(canAddCaptions(p, PROJECT)).toBe(false);
    write(p, PROJECT, figure('a'), said('Mine', 'caption'), figure('b'));
    addCaptions(p, PROJECT);
    expect(textOf(p, PROJECT)).toEqual(['a', 'caption: Mine', 'b', 'caption: Plate. ']);
  });

  it('cannot be done where the document says nothing of captions', () => {
    const p = document({});
    write(p, PROJECT, figure('a'));
    expect(canAddCaptions(p, PROJECT)).toBe(false);
  });
});

describe('Update captions', () => {
  const text = (text: string, marks: object = {}): Inline =>
    ({ kind: 'text', text, marks }) as Inline;
  const count = (more: object = {}): Inline => ({ kind: 'field', says: 'count', ...more });
  const number = { kind: { name: 'caption-number', lang: '' } };
  const LINES = {
    figure: { text: '@figure {count}.', kind: 'caption-number' },
    table: { text: '@table {count}.', kind: 'caption-number' },
    equation: { text: '({count})' },
  };
  const said = (p: Project, sort: string, text: string, kind = 'caption-number') =>
    sayDesignIn(p, PROJECT, { [`captions/${sort}`]: { text, kind } });
  /** The caption of an image that says this, once captions are updated by a line; and nothing where nothing was done. */
  const updated = (content: Inline[], line = 'Fig. {count}:', kind = 'caption-number') => {
    const p = document(LINES);
    said(p, 'figure', line, kind);
    write(p, PROJECT, figure('f'), paragraph(content, 'caption'));
    if (!canUpdateCaptions(p, PROJECT, 'figure')) return null;
    updateCaptions(p, PROJECT, 'figure');
    // Then all begin so.
    expect(canUpdateCaptions(p, PROJECT, 'figure')).toBe(false);
    const [, caption] = readBody(p.fragment(PROJECT, 'body')!);
    return caption.kind === 'paragraph' ? caption.content : null;
  };
  const inWords = (content: Inline[] | null) => content && told([paragraph(content)])[0].slice(6);

  it('has every caption of a sort of thing begin as the document says, and no other, in one step of undo', () => {
    const p = document(LINES);
    const part = p.addChild(PROJECT, { title: 'The tides' })!;
    const out = p.addChild(PROJECT, { title: 'Left out' })!;
    const shown = p.addChild(PROJECT, { title: 'In a box' })!;
    p.sayDesign(PROJECT, { 'pages/text/boxes/b': { carries: { element: shown } } });
    write(p, PROJECT, figure('a'), equation('e'));
    write(p, part, { kind: 'row', items: [figure('b'), figure('c')] }, table('t', [figure('d')]));
    for (const element of [out, shown]) write(p, element, figure(element));
    addCaptions(p, PROJECT);
    for (const element of [out, shown])
      p.setCaption(element, [{ block: 0 }], newCaption(p, PROJECT, 'figure'));
    p.setExcluded(out, true);
    expect(canUpdateCaptions(p, PROJECT, 'figure')).toBe(false);
    said(p, 'figure', 'Fig. {count-i}:');
    expect(
      (['figure', 'table', 'equation'] as const).map((of) => canUpdateCaptions(p, PROJECT, of)),
    ).toEqual([true, false, false]);
    p.checkpoint();
    const was = [PROJECT, part, out, shown].map((element) => textOf(p, element));
    updateCaptions(p, PROJECT, 'figure');
    p.checkpoint();
    const now = [PROJECT, part, out, shown].map((element) => textOf(p, element));
    expect(now[0]).toEqual(['a', 'caption: Fig. #: ', 'e', 'caption: (#)']);
    expect(now[1]).toEqual([
      'row',
      'b',
      'caption: Fig. #: ',
      'c',
      'caption: Fig. #: ',
      'table-caption: Table #. ',
      't',
    ]);
    const cell = readBody(p.fragment(part, 'body')!).at(-1)!;
    expect(cell.kind === 'table' && told(cell.rows[0][0].content)).toEqual([
      'd',
      'caption: Fig. #: ',
    ]);
    expect(now[2]).toEqual(was[2]);
    expect(now[3][1]).toBe('caption: Fig. #: ');
    expect(p.blocksOf(PROJECT)[1]).toMatchObject({
      content: [{}, { says: 'count', written: 'i' }, {}, {}],
    });
    p.undo();
    expect([PROJECT, part, out, shown].map((element) => textOf(p, element))).toEqual(was);
  });

  it('changes nothing of what the writer wrote, nor a comment on it, nor what points to the caption', () => {
    const p = document(LINES);
    const words = [
      text('Harbour', { em: {} }),
      text(' at '),
      text('noon', { target: { id: 'n' } }),
    ];
    const content = [
      text('Figure ', { ...number, target: { id: 'w' } }),
      count({ id: 'c', marks: { ...number, target: { id: 'w' } } }),
      text('.', number),
      text(' '),
      ...words,
    ];
    write(p, PROJECT, figure('f'), { ...paragraph(content, 'caption'), short: 'Short' });
    // On the word Harbour, which begins at the eleventh letter.
    const at = (at: number) => ({ steps: [{ block: 1 }], at });
    const note = { id: 'x', author: 'A', created: '', text: 'Which?' };
    p.transact(() =>
      p.takeThreads(PROJECT, [
        { id: 'o', passage: { from: at(10), to: at(17), text: 'Harbour' }, notes: [note] } as never,
      ]),
    );
    const commented = () => p.threadsCarried(PROJECT)[0].passage;
    expect(commented()).toMatchObject({ from: at(10), to: at(17) });
    said(p, 'figure', 'Fig. {count}');
    updateCaptions(p, PROJECT, 'figure');
    const [, caption] = p.blocksOf(PROJECT);
    expect(caption).toMatchObject({ kind: 'paragraph', name: 'caption', short: 'Short' });
    // What was a target is one still, and the count is the same.
    expect(caption.kind === 'paragraph' && caption.content).toEqual([
      text('Fig. ', { ...number, target: { id: 'w' } }),
      { ...count({ id: 'c' }), marks: { ...number, target: { id: 'w' } } },
      text(' '),
      ...words,
    ]);
    expect(commented()).toMatchObject({ from: at(7), to: at(14) });
  });

  it('puts in what lacks, and takes the place of a label that was typed', () => {
    const words = text('Harbour');
    expect(inWords(updated([words]))).toBe('Fig. #: Harbour');
    expect(inWords(updated([]))).toBe('Fig. #: ');
    for (const label of [
      [text('Map '), count(), text('. ')],
      [text('('), count(), text(') ')],
      [
        text('Fig. '),
        { kind: 'field', says: 'number', of: 'chapter' } as Inline,
        text('.'),
        count(),
        text('\u2002'),
      ],
      [text('Extended Data Fig. '), count(), text(' | ')],
      // Its number was taken out.
      [text('Figure .', number), text(' ')],
      [text('Figure ', number), count({ marks: number }), text(' – ', number)],
    ])
      expect(inWords(updated([...label, words]))).toBe('Fig. #: Harbour');
  });

  it('takes none of the writer’s words for a label, and leaves a number that stands among them', () => {
    const left = [
      [text('Harbour ('), count(), text(')')],
      [text('Map of Attica '), count()],
      [text('As map '), count(), text(' shows, the harbour')],
      [text('Harbour, map '), count(), text('. Later')],
      [{ kind: 'break' } as Inline, text('Map '), count()],
    ];
    expect(left.map((content) => updated(content))).toEqual(left.map(() => null));
    // Those of a caption that is of the kind of words all through.
    const all = [
      text('Figure ', number),
      count({ marks: number }),
      text('. Harbour at noon', number),
    ];
    expect(inWords(updated(all))).toBe('Fig. #: Harbour at noon');
    expect(inWords(updated([text('Harbour at noon', number)]))).toBe('Fig. #: Harbour at noon');
  });

  it('leaves out the number where the line has no count, but not one that words point to', () => {
    const words = text('Harbour');
    const was = (more: object = {}) => [text('Figure '), count(more), text('. '), words];
    expect(inWords(updated(was(), 'Photo:'))).toBe('Photo: Harbour');
    expect(inWords(updated(was(), ''))).toBe('Harbour');
    expect(updated([words], '')).toBeNull();
    expect(updated(was({ id: 'c' }), 'Photo:')).toBeNull();
    expect(updated(was({ id: 'c' }), 'Photo:', '')).toBeNull();
    // Of no kind of words, it is known again all the same.
    expect(inWords(updated(was(), 'Photo:', ''))).toBe('Photo: Harbour');
  });

  it('parts the number of an equation from words after it, and is of the first caption that has one alone', () => {
    const p = document(LINES);
    const [first, second] = [
      paragraph([text('('), count(), text(')where x is small')], 'caption'),
      paragraph([text('Source: the archive')], 'caption'),
    ];
    write(p, PROJECT, equation('e'), first, second, equation('f'), second);
    said(p, 'equation', '[{count}]', '');
    updateCaptions(p, PROJECT, 'equation');
    expect(textOf(p, PROJECT)).toEqual([
      ...['e', 'caption: [#] where x is small', 'caption: Source: the archive'],
      ...['f', 'caption: [#] Source: the archive'],
    ]);
    expect(canUpdateCaptions(p, PROJECT, 'equation')).toBe(false);
  });

  it('is nothing to a caption of a kind that says itself how it begins, nor to what is typeset by itself', () => {
    const p = document(LINES);
    const [map, small] = ['Map', 'Small'].map((name) =>
      p.createPassageKind({ name, family: 'paragraph', basedOn: 'caption' })!,
    );
    sayDesignIn(p, PROJECT, { [`kinds/${map}/begins`]: { text: 'Map {count}.', kind: '' } });
    const label = [text('Map '), count(), text('. ')];
    write(p, PROJECT, figure('a'), paragraph(label, map), figure('b'), paragraph(label, small));
    const own = p.addChild(PROJECT, { title: 'By itself' })!;
    p.holdType(own, {
      type: cleanType({ id: 'essay', name: 'Essay' })!,
      design: { captions: { figure: { text: 'Plate {count}.' } } },
    } as never);
    p.setDocument(own, { template: 'essay' });
    write(p, own, figure('c'), paragraph(label, 'caption'));
    updateCaptions(p, PROJECT, 'figure');
    expect(textOf(p, PROJECT)).toEqual(['a', `${map}: Map #. `, 'b', `${small}: Figure #. `]);
    expect(textOf(p, own)).toEqual(['c', 'caption: Map #. ']);
    updateCaptions(p, own, 'figure');
    expect(textOf(p, own)).toEqual(['c', 'caption: Plate #. ']);
  });
});

describe('the captions of a thing in the project', () => {
  it('are found by the way to it, given and taken away', () => {
    const p = document();
    write(
      p,
      PROJECT,
      said('One', 'text'),
      { kind: 'row', items: [figure('a'), said('A', 'caption'), figure('b')] },
      said('T', 'table-caption'),
      table('t', []),
    );
    const [a, b, t] = [[{ block: 1 }, { of: 0 }], [{ block: 1 }, { of: 2 }], [{ block: 3 }]];
    expect([a, b, t].map((way) => p.hasCaption(PROJECT, way))).toEqual([true, false, true]);
    expect(p.hasCaption(PROJECT, [{ block: 0 }])).toBeNull();
    expect([a, b, t].map((way) => p.captionsAt(PROJECT, way))).toEqual([
      [[{ block: 1 }, { of: 1 }]],
      [],
      [[{ block: 2 }]],
    ]);
    p.setCaption(PROJECT, b, said('B', 'caption'));
    p.setCaption(PROJECT, a, null);
    p.setCaption(PROJECT, t, null);
    expect(textOf(p, PROJECT)).toEqual(['text: One', 'row', 'a', 'b', 'caption: B', 't']);
  });
});

describe('what a list has for a caption', () => {
  it('is said on the pages of the image, the table or the caption itself, and one undo takes it back', () => {
    const p = document();
    write(
      p,
      PROJECT,
      figure('f'),
      said('Under it', 'caption'),
      said('T', 'table-caption'),
      table('t'),
      said('One', 'text'),
    );
    const short = () => [0, 1, 2, 3, 4].map((block) => p.shortCaption(PROJECT, [{ block }]));
    expect(short()).toEqual(['', '', '', '', null]);
    p.checkpoint();
    p.setShortCaption(PROJECT, [{ block: 0 }], ' Short ');
    expect(short()).toEqual(['Short', 'Short', '', '', null]);
    // It is in the text, and the document says that it has what an earlier version does not know.
    expect(p.blocksOf(PROJECT)[1]).toMatchObject({ kind: 'paragraph', short: 'Short' });
    expect(formOf(p.doc)).toBe(7);
    p.undo();
    expect(short()).toEqual(['', '', '', '', null]);
    p.setShortCaption(PROJECT, [{ block: 2 }], 'Rows');
    p.setShortCaption(PROJECT, [{ block: 4 }], 'Nothing');
    expect(short()).toEqual(['', '', 'Rows', 'Rows', null]);
    p.setShortCaption(PROJECT, [{ block: 3 }], '');
    expect(p.blocksOf(PROJECT)[2]).not.toHaveProperty('short');
  });
});

describe('the space after what a caption begins with', () => {
  it('is an ordinary one, or that which the design says', () => {
    const begins = (text: string) => {
      const p = document({ figure: { text }, equation: { text: '({count}) ' } });
      return told([newCaption(p, PROJECT, 'figure'), newCaption(p, PROJECT, 'equation')]);
    };
    expect(begins('Plate {count}.')).toEqual(['caption: Plate #. ', 'caption: (#)']);
    expect(begins('Plate {count}.\u2002')).toEqual(['caption: Plate #.\u2002', 'caption: (#)']);
  });
});

describe('something taken out of a text', () => {
  it('goes with its captions, is found by its id, and one undo brings it back', () => {
    const p = document();
    write(p, PROJECT, said('One', 'text'), figure('f'), said('Under it', 'caption'), table('t'));
    expect(p.whereIsThing('f')).toEqual({ element: PROJECT, steps: [{ block: 1 }] });
    expect(told(p.thingAt(PROJECT, [{ block: 1 }]))).toEqual(['f', 'caption: Under it']);
    p.checkpoint();
    expect(p.removeThing(PROJECT, [{ block: 1 }])).toBe(true);
    expect(textOf(p, PROJECT)).toEqual(['text: One', 't']);
    p.undo();
    expect(textOf(p, PROJECT)).toEqual(['text: One', 'f', 'caption: Under it', 't']);
    // A paragraph is none such.
    expect([p.removeThing(PROJECT, [{ block: 0 }]), p.whereIsThing('gone')]).toEqual([false, null]);
  });

  it('leaves the others of its row, and a cell with a paragraph in it', () => {
    const p = document();
    const row: Block = { kind: 'row', items: [figure('a'), figure('b')] };
    write(p, PROJECT, row, table('t', [equation('e')]));
    p.removeThing(PROJECT, [{ block: 0 }, { of: 0 }]);
    expect(p.whereIsThing('b')).not.toBeNull();
    p.removeThing(PROJECT, [{ block: 1 }, { cell: [0, 0] }, { block: 0 }]);
    const [, last] = readBody(p.fragment(PROJECT, 'body')!);
    expect(last.kind === 'table' && last.rows[0][0].content).toHaveLength(1);
  });
});
