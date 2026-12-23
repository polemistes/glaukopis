import { describe, expect, it } from 'vitest';
import { bodySchema, titleSchema } from '$lib/project/model/schema';
import { selectedAt, spotAt } from './places';

const p = (...content: unknown[]) => ({ type: 'paragraph', content });
const t = (text: string) => ({ type: 'text', text });
const doc = bodySchema.nodeFromJSON({
  type: 'doc',
  content: [
    p(t('One '), { type: 'citation', attrs: { items: [{ id: 'nagy' }] } }, t(' two'), {
      type: 'footnote',
      content: [t('A note')],
    }),
    { type: 'equation', attrs: { tex: ' ' } },
    { type: 'figure', attrs: { file: 'f' }, content: [t('Said of it')] },
    p(t('The last')),
  ],
});

/** What is selected, in words. */
function words(steps: Parameters<typeof selectedAt>[1], from: number, to: number) {
  const found = selectedAt(doc, steps, from, to);
  if (!found) return null;
  if (found.note !== undefined) {
    const note = doc.nodeAt(found.note)!;
    return `note: ${note.textBetween(found.from, found.to)}`;
  }
  return found.thing ? doc.nodeAt(found.from)!.type.name : doc.textBetween(found.from, found.to);
}

const cell = (...content: unknown[]) => ({ type: 'table_cell', content });
const table = bodySchema.nodeFromJSON({
  type: 'doc',
  content: [
    p(t('Before')),
    {
      type: 'tabular',
      content: [
        { type: 'table_caption', content: [t('A table')] },
        {
          type: 'table',
          content: [
            {
              type: 'table_row',
              content: [
                cell(p(t('One'), { type: 'footnote', content: [t('A note')] })),
                cell(p()),
                cell(p(t('a')), p(t('Two words'))),
              ],
            },
          ],
        },
      ],
    },
  ],
});

describe('places of the pages in a table in an editor', () => {
  const of = (n: number, block = 0) => [
    { block: 1 },
    { cell: [0, n] as [number, number] },
    { block },
  ];
  const words = (steps: Parameters<typeof selectedAt>[1], from: number, to: number) => {
    const found = selectedAt(table, steps, from, to)!;
    if (found.note !== undefined)
      return `note: ${table.nodeAt(found.note)!.textBetween(found.from, found.to)}`;
    return found.thing
      ? table.nodeAt(found.from)!.type.name
      : table.textBetween(found.from, found.to);
  };

  it('finds the words of a cell, what is said of the table, and a note that is called in it', () => {
    expect(words(of(2, 1), 4, 9)).toBe('words');
    expect(words([{ block: 1 }, 'caption'], 2, 7)).toBe('table');
    expect(words([...of(0), { note: 3 }], 2, 6)).toBe('note: note');
  });

  it('puts the cursor in a cell with nothing in it, and takes the table itself whole', () => {
    const { from, to, thing } = selectedAt(table, of(1), 0, 0)!;
    expect([from, thing]).toEqual([to, false]);
    expect(table.resolve(from).node(-1).type.name).toBe('table_cell');
    expect(spotAt(table, from, 'body')).toEqual({ steps: of(1), at: 0 });
    expect(words([{ block: 1 }], 0, 0)).toBe('tabular');
  });
});

describe('places of the pages in an editor', () => {
  it('finds the letters that a word on a page came from', () => {
    expect(words([{ block: 0 }], 0, 3)).toBe('One');
    expect(words([{ block: 0 }], 6, 9)).toBe('two');
    expect(words([{ block: 0 }], 4, 5)).toBe('citation');
    expect(words([{ block: 0 }, { note: 9 }], 2, 6)).toBe('note: note');
    // An equation with nothing in it is not on the pages, and not counted.
    expect(words([{ block: 1 }], 0, 0)).toBe('figure');
    expect(words([{ block: 1 }, 'caption'], 0, 4)).toBe('Said');
    expect(words([{ block: 2 }], 4, 8)).toBe('last');
  });

  it('goes to the nearest there is where a text is gone', () => {
    expect(words([{ block: 2 }, { note: 3 }], 0, 2)).toBe('');
    expect(words([{ block: 9 }], 0, 2)).toBeNull();
  });

  it('tells where the cursor is, as it finds it again', () => {
    for (const [steps, so] of [
      [[{ block: 0 }], 2],
      [[{ block: 0 }], 4],
      [[{ block: 0 }], 7],
      [[{ block: 1 }, 'caption'], 5],
      [[{ block: 2 }], 0],
      [[{ block: 2 }], 8],
    ] as const) {
      const { from } = selectedAt(doc, steps, so, so)!;
      expect(spotAt(doc, from, 'body')).toEqual({ steps, at: so });
    }
    const name = titleSchema.nodeFromJSON({
      type: 'doc',
      content: [{ type: 'title', content: [t('Name')] }],
    });
    expect(spotAt(name, 3, 'title')).toEqual({ steps: ['name'], at: 2 });
    expect(selectedAt(name, ['name'], 1, 3)).toMatchObject({ from: 2, to: 4 });
  });
});
