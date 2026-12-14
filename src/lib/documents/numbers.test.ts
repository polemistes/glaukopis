import { describe, expect, it } from 'vitest';
import type { Imported } from '$lib/api/imported';
import { makeImported } from '$lib/project/model/import';
import { Project } from '$lib/project/model/project.svelte';
import { inlineText, type Inline } from '$lib/project/model/text';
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

  it('leave a name empty by what the design divides a document into', () => {
    expect(mayBeNameless({ divisions: ['section'] })).toBe(false);
    expect(mayBeNameless({ divisions: [{ name: 'chapter', nameless: true }] })).toBe(true);
    expect(mayBeNameless({})).toBe(false);
    expect(mayBeNameless(null)).toBe(false);
  });
});
