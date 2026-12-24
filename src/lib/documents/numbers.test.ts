import { describe, expect, it } from 'vitest';
import type { Imported } from '$lib/api/imported';
import { makeImported } from '$lib/project/model/import';
import { Project } from '$lib/project/model/project.svelte';
import { inlineText } from '$lib/project/model/text';
import type { Block, Inline } from '$lib/api/text';
import { PROJECT } from '$lib/project/model/types';
import { mayBeNameless, numbersIn, withoutNumbers } from './numbers';

const text = (text: string, marks: Record<string, true> = {}): Inline => ({
  kind: 'text',
  text,
  marks,
});

/** A file of headings, each with how many of its signs the core said are a number. */
const file = (...headings: [Inline[] | string, number?][]) =>
  ({
    sections: headings.map(([heading, numbered]) => ({
      level: 1,
      heading: typeof heading === 'string' ? [text(heading)] : heading,
      numbered,
      blocks: [],
    })),
  }) as unknown as Imported;

const names = (imported: Imported) => imported.sections.map((s) => inlineText(s.heading));

const book = file(
  ['Introduction'],
  ['1. The sea', 3],
  ['2. The moon', 3],
  ['Chapter 3: A stick', 11],
  ['Chapter 4', 9],
);

describe('the numbers written into names', () => {
  it('are left out, and a name that is nothing else stays', () => {
    expect(names(withoutNumbers(book, false))).toEqual([
      'Introduction',
      'The sea',
      'The moon',
      'A stick',
      'Chapter 4',
    ]);
  });

  it('leave a name empty where the type has chapters that may be without one', () => {
    expect(names(withoutNumbers(book, true)).at(-1)).toBe('');
  });

  it('take nothing of the marks and of what else stands in the name', () => {
    const marked = file([[text('1'), text('. The '), text('sea', { em: true })], 3]);
    expect(withoutNumbers(marked, false).sections[0].heading).toEqual([
      text('The '),
      text('sea', { em: true }),
    ]);
    // The file as it was read is not changed.
    expect(names(marked)).toEqual(['1. The sea']);
  });

  it('are counted, with the first of each way they are written', () => {
    expect(numbersIn(book, false)).toEqual({
      count: 3,
      examples: [
        { written: '1. The sea', left: 'The sea' },
        { written: 'Chapter 3: A stick', left: 'A stick' },
      ],
    });
    expect(numbersIn(book, true).count).toBe(4);
    expect(numbersIn(file(['The sea']), true)).toEqual({ count: 0, examples: [] });
  });

  it('are none of the names of the tree that is made, or are there as they were written', () => {
    const tree = (read: Imported) => {
      const whole = { ...read, title: [text('Tides')], authors: [], keywords: [], styles: [] };
      const project = new Project(null);
      project.begin('Book');
      const made = makeImported(project, PROJECT, whole)!;
      return made.elements.slice(1).map((id) => project.node(id)?.title);
    };
    expect(tree(withoutNumbers(book, true))).toEqual([
      'Introduction',
      'The sea',
      'The moon',
      'A stick',
      '',
    ]);
    expect(tree(book)).toEqual(names(book));
  });

  it('leave a name empty where a level shows its number where there is no name', () => {
    const type = (numbered: string) => ({ levels: ['chapter'], parts: { chapter: { numbered } } });
    expect(mayBeNameless(type('named'))).toBe(false);
    expect(mayBeNameless(type('nameless'))).toBe(true);
    expect(mayBeNameless(type('always'))).toBe(true);
    // An appendix with its number is no level: in a plain document nothing would stand for the name.
    expect(mayBeNameless({ parts: { appendix: { numbered: 'always' } } })).toBe(false);
    expect(mayBeNameless({})).toBe(false);
    expect(mayBeNameless(null)).toBe(false);
  });
});

describe('the word and the number that a caption begins with', () => {
  const figure = { kind: 'figure', id: '', file: 'a', extension: 'png', name: '', width: 50 };
  const said = (content: Inline[], name = 'caption') => ({
    kind: 'paragraph',
    name,
    indent: 0,
    content,
  });
  const read = {
    sections: [
      {
        level: 1,
        heading: [text('The sea')],
        blocks: [
          figure,
          said([text('Figure '), text('1', { em: true }), text(': The shield')]),
          { kind: 'row', items: [figure, said([text('Map 2.iv. The coast')])] },
          said([text('Table 3')], 'table-caption'),
          said([text('Plate S12: Rings')]),
          said([text('Figur : Skjoldet')]),
          figure,
          said([text('Figure one: not found')]),
          // No caption, whatever it begins with.
          said([text('Figure 1: in the text')], 'text'),
        ],
      },
    ],
    captions: [
      { written: 'Figure 1:' },
      { written: 'Map 2.iv.' },
      { written: 'Table 3' },
      { written: 'Plate S12:' },
      { written: 'Figur :' },
    ],
  } as unknown as Imported;

  it('become the words and a count where the numbers are left out, however deep the caption stands', () => {
    const blocks = withoutNumbers(read, false).sections[0].blocks;
    /** What each caption says, a count by how it is written. */
    const told = (list: Block[]): string[] =>
      list.flatMap((b) =>
        b.kind === 'row'
          ? told(b.items)
          : b.kind === 'paragraph'
            ? [
                b.content
                  .map((i) =>
                    i.kind === 'text' ? i.text : i.kind === 'field' ? `[${i.written ?? 1}]` : '',
                  )
                  .join(''),
              ]
            : [],
      );
    expect(told(blocks)).toEqual([
      'Figure [1]: The shield',
      // Of a number in parts the last is the count, written as it was.
      'Map 2.[i]. The coast',
      'Table [1]',
      'Plate S[1]: Rings',
      // A program counted this one, and the number did not come with the file.
      'Figur [1]: Skjoldet',
      // What the core did not find stays as it is written.
      'Figure one: not found',
      'Figure 1: in the text',
    ]);
    expect(numbersIn(read, false).count).toBe(5);
    // What it begins with is of the kind of words for that, with the marks that it had.
    const [, first] = blocks as Extract<Block, { kind: 'paragraph' }>[];
    const number = { kind: { name: 'caption-number', lang: '' } };
    expect(first.content).toEqual([
      text('Figure ', number as never),
      { kind: 'field', says: 'count', marks: number },
      text(':', number as never),
      text(' The shield'),
    ]);
  });
});
