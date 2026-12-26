import { describe, expect, it } from 'vitest';
import type { Block, Inline } from '$lib/api/text';
import { outlineAsked, outlineOf } from './outline';
import { bodyFacts, joinedFacts, paragraph } from './text';

const t = (text: string): Inline => ({ kind: 'text', text, marks: { em: true } });
const count = (more: { written?: string; id?: string } = {}): Inline => ({
  kind: 'field',
  says: 'count',
  ...more,
});
const chapter: Inline = { kind: 'field', says: 'number', of: 'chapter' };
const image = (): Block => ({
  kind: 'figure',
  id: 'an-image',
  file: 'f',
  extension: 'png',
  name: '',
  alt: '',
  width: 100,
});

/** The facts of a text read part by part, as a project reads one. */
const factsOf = (blocks: Block[]) => joinedFacts(blocks.map((b) => bodyFacts([b])));
const asked = (blocks: Block[]) => {
  const { outline, asks } = factsOf(blocks);
  return outlineAsked(
    outline,
    asks,
    (nth) => `#${nth}`,
    (ask) => `?${ask}`,
  );
};
/** The words of an outline, with each of its fields and things as what it is asked by. */
const told = (blocks: Block[]): string[] => {
  const line = (inlines: Inline[]): string =>
    inlines
      .map((i) =>
        i.kind === 'text'
          ? i.text
          : i.kind === 'field'
            ? `[${i.id ?? i.says}]`
            : i.kind === 'footnote'
              ? `(${line(i.content)})`
              : i.kind,
      )
      .join('');
  return asked(blocks).flatMap((b): string[] =>
    b.kind === 'paragraph'
      ? [`${b.name}: ${line(b.content)}`]
      : b.kind === 'figure'
        ? [`image ${b.id}`]
        : b.kind === 'table'
          ? [`table ${b.id}`, ...b.rows.flat().map((c) => c.content.length + '')]
          : [b.kind],
  );
};

describe('the outline of a text', () => {
  it('has what stands before a count, and nothing of what comes after it or stands elsewhere', () => {
    const blocks = [
      paragraph([t('A long text with nothing in it.')]),
      paragraph([
        t('Figure '),
        chapter,
        t('.'),
        count({ written: 'i', id: 'own' }),
        t('. An owl.'),
      ]),
      paragraph([t('See '), { kind: 'footnote', content: [t('Law '), count(), t(' and more')] }]),
    ];
    // What a field says of the element is asked for once, by itself.
    expect(told(blocks)).toEqual([
      'text: Figure [number].[#0]',
      'text: See (Law [#1])',
      'text: [?number:chapter]',
    ]);
    const before = JSON.stringify(asked(blocks));
    blocks[0] = paragraph([t('Other words, and a paragraph more.')]);
    blocks.splice(1, 0, paragraph([t('Another.')]));
    blocks[2] = paragraph([t('Figure '), chapter, t('.'), count({ written: 'i' }), t('. A hawk.')]);
    expect(JSON.stringify(asked(blocks))).toBe(before);
  });

  it('is of nothing in a text without anything that is numbered', () => {
    expect(asked([paragraph([t('Words.'), { kind: 'field', says: 'page' }])])).toEqual([]);
  });

  it('has the kinds that stand between an image and a count, once where several are alike', () => {
    const caption = paragraph([t('Figure '), count(), t('.')], 'caption');
    const blocks = [
      image(),
      caption,
      paragraph([t('One.')]),
      paragraph([t('Two.')]),
      paragraph([t('Three.')], 'quote'),
      image(),
      paragraph([t('Plate '), count(), t(' of many')], 'plate'),
    ];
    expect(told(blocks)).toEqual([
      'image #0',
      'caption: Figure [#1]',
      'text: ',
      'quote: ',
      'image #2',
      'plate: Plate [#3]',
    ]);
    // Many of them part the two, whichever they are, and what stands before all or after all is nothing to them.
    const many = Array.from({ length: 20 }, (_, i) =>
      paragraph([t('x')], i % 2 ? 'text' : 'quote'),
    );
    expect(told([...many, caption, ...many, image(), ...many])).toEqual([
      'caption: Figure [#0]',
      'break',
      'image #1',
    ]);
    // Where nothing is counted by a field, an image is all there is.
    expect(told([image(), paragraph([t('One.')])])).toEqual(['image #0']);
  });

  it('has the images in the cells of a table, each with what stands in the same cell', () => {
    const cell = (content: Block[]) => ({ content, colspan: 1, rowspan: 1, header: false });
    const caption = paragraph([t('Figure '), count()], 'caption');
    const row = [
      cell([paragraph([t('Seen')]), image(), caption]),
      cell([image()]),
      cell([paragraph([t('x')])]),
      cell([caption]),
    ];
    const [table] = outlineOf([{ kind: 'table', id: 't', rows: [row], width: 0 }]);
    if (table.kind !== 'table') throw new Error(table.kind);
    expect(table.rows.map((cells) => cells.map((one) => one.content.map((b) => b.kind)))).toEqual([
      [['figure', 'paragraph'], ['figure'], ['paragraph']],
    ]);
  });

  it('gives each thing its place among those that the facts of the text have', () => {
    const cell = (content: Block[]) => ({ content, colspan: 1, rowspan: 1, header: false });
    const blocks: Block[] = [
      paragraph([t('Table '), count()], 'table-caption'),
      {
        kind: 'table',
        id: 't',
        rows: [[cell([paragraph([t('A')])]), cell([paragraph([t('('), count()])])]],
        width: 0,
      },
      { kind: 'parallel', left: [paragraph([count()])], right: [paragraph([t('x')])] },
      { kind: 'equation', id: 'e', tex: 'x' },
    ];
    expect(factsOf(blocks).set.map((s) => s.kind)).toEqual([
      'count',
      'table',
      'count',
      'count',
      'equation',
    ]);
    const ids = [...JSON.stringify(asked(blocks)).matchAll(/"id":"(#\d)"/g)].map((m) => m[1]);
    expect([...ids].sort()).toEqual(['#0', '#1', '#2', '#3', '#4']);
  });
});

describe('a field among the facts of a text', () => {
  it('is no word, and no empty text either', () => {
    const facts = bodyFacts([
      paragraph([t('Two words'), count(), { kind: 'field', says: 'title' }]),
    ]);
    expect(facts.words).toBe(2);
    expect(bodyFacts([paragraph([{ kind: 'field', says: 'page' }])])).toMatchObject({
      words: 0,
      empty: false,
      asks: [],
    });
  });

  it('is told apart by the words after it, and by those before it', () => {
    const { set } = bodyFacts([paragraph([t('Figure '), count({ id: 'a' }), t('. An  owl.')])]);
    expect(set).toEqual([{ kind: 'count', id: 'a', words: 'An owl.', before: 'Figure ' }]);
  });
});
