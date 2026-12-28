import { describe, expect, it } from 'vitest';
import lists from '../../../../tests/numberings.json';
import type { Numbering, NumbersSaid } from '$lib/api/numberings';
import type { Step } from '$lib/api/pages';
import type { Block, Inline, TableCell } from '$lib/api/text';
import {
  countText,
  holdsFor,
  NOTHING_COUNTED,
  numberAfter,
  paragraphsOf,
  readNumber,
  refersAt,
  sameCounted,
  unitsOf,
  writeNumber,
} from './numberings';
import { linemark, paragraph } from './text';

interface Line {
  w: string;
  s: NumbersSaid;
}
interface Short {
  k?: string;
  l?: (string | Line)[];
  on?: Record<string, boolean>;
  new?: true;
  figure?: true;
  left?: Short[];
  right?: Short[];
  cells?: Short[][][];
}
interface Told {
  text: Short[];
  /** The numberings that hold in it: all of them where nothing is said. */
  reach?: string[];
  heading?: boolean;
}
interface Case {
  of: string;
  numberings: Numbering[];
  texts: (Short[] | Told)[];
  /** The numbers of each text: the id, the number, what is printed and what a cross-reference says. */
  numbers: string[][];
  /** What a cross-reference to a letter says: in which text, the way to its paragraph, how far into that, of which numbering. */
  asked?: [text: number, steps: Step[], at: number, id: string, says: string | null][];
}

/** Words of the list, with `{V}` for a place of a numbering, and `{V=17}` for one with something typed. */
function wordsOf(words: string): Inline[] {
  return words
    .split(/(\{[^}]*\})/)
    .filter(Boolean)
    .map((part): Inline => {
      const place = /^\{([^=}]*)(?:=(.*))?\}$/.exec(part);
      if (!place) return { kind: 'text', text: part, marks: {} };
      const said = place[2] === undefined ? {} : { said: { number: place[2] } };
      return { kind: 'place', numbering: place[1], ...said };
    });
}

function blockOf(short: Short): Block {
  if (short.left)
    return { kind: 'parallel', left: short.left.map(blockOf), right: short.right!.map(blockOf) };
  if (short.figure)
    return { kind: 'figure', id: '', file: '', extension: '', name: '', alt: '', width: 1 };
  if (short.cells) {
    const cell = (content: Short[]): TableCell => ({
      content: content.map(blockOf),
      colspan: 1,
      rowspan: 1,
      header: false,
    });
    return { kind: 'table', id: '', width: 0, rows: short.cells.map((row) => row.map(cell)) };
  }
  const content = short.l!.flatMap((line, n): Inline[] => {
    const said = typeof line === 'string' ? null : line;
    return [
      ...(n ? [{ kind: 'break' } as const] : []),
      ...(said ? [{ ...linemark(), numbers: said.s }] : []),
      ...wordsOf(said ? said.w : (line as string)),
    ];
  });
  return {
    ...paragraph(content, short.k),
    ...(short.on ? { numberings: short.on } : {}),
    ...(short.new ? { new: true as const } : {}),
  };
}

// The pages are held to the same (`crates/document/src/numberings.rs`).
describe('the numberings of a text', () => {
  for (const { of, numberings, texts, numbers, asked } of lists as Case[])
    it(of, () => {
      let counted = NOTHING_COUNTED;
      const said: Parameters<typeof refersAt>[0][] = [];
      const all = numberings.map((one, n) => ({ n, of: one }));
      const got = texts.map((given) => {
        const {
          text,
          reach,
          heading = false,
        }: Told = Array.isArray(given) ? { text: given } : given;
        const here = all.filter((one) => !reach || reach.includes(one.of.id));
        const units = unitsOf(text.map(blockOf), heading, here);
        const { numbers, after } = countText(units, here, counted);
        said.push({ units, numbers, before: counted });
        counted = after;
        return numbers.map(({ n, label, printed, refers }) => {
          const said = `${all[n].of.id} ${label ?? '-'}`;
          const words = printed === null ? '' : `=${printed}`;
          return said + words + (all[n].of.refers && label !== null ? ` (${refers})` : '');
        });
      });
      expect(got).toEqual(numbers);
      const refers = (asked ?? []).map(([text, steps, at, id]) => {
        const one = all.find(({ of }) => of.id === id)!;
        return [text, steps, at, id, refersAt(said[text], one, { steps, at })];
      });
      expect(refers).toEqual(asked ?? []);
    });
});

const places: Numbering = { id: 'P', numbers: 'places' };
const lines: Numbering = { id: 'L', numbers: 'lines' };

describe('what comes after a number that was typed', () => {
  it('has a letter raised at a place, and a number elsewhere', () => {
    expect(numberAfter('17a', places)).toBe('17b');
    expect(numberAfter('17Z', places)).toBe('17AA');
    expect(numberAfter('17a', lines)).toBe('18');
    expect(numberAfter('3:16', places)).toBe('3:17');
    expect(numberAfter('Prol.', places)).toBeNull();
  });

  it('is as much more as the step says', () => {
    expect(numberAfter('10', { ...places, step: 5 })).toBe('15');
    expect(numberAfter('10', { ...places, step: -1 })).toBe('9');
  });

  it('is written back as it was read', () => {
    for (const typed of ['7', '007', '1094a1', '§ 12'])
      expect(writeNumber(readNumber(typed, lines)!)).toBe(typed);
  });
});

describe('where a number stands', () => {
  it('is told by the way to its paragraph and the letter its line begins with', () => {
    const block = blockOf({ l: [{ w: 'ab', s: { L: { number: '3' } } }, 'cd'] });
    const here = [{ n: 0, of: lines }];
    const { numbers } = countText(unitsOf([block], false, here), here);
    expect(numbers.map(({ spot, set }) => [spot, set])).toEqual([
      [{ steps: [{ block: 0 }], at: 0 }, true],
      // The mark of the first line counts one, and so does the break.
      [{ steps: [{ block: 0 }], at: 4 }, false],
    ]);
  });
});

describe('what is told of a number besides', () => {
  const told = (texts: Short[], of: Numbering) => {
    const here = [{ n: 0, of }];
    const { numbers } = countText(unitsOf(texts.map(blockOf), false, here), here);
    return numbers.map(({ begins, usually }) => {
      const says = (one: string, is: unknown) => (is ? one : '-');
      const { counted, shown, begins: at } = usually!;
      return says('b', begins) + says('C', counted) + says('S', shown) + says('B', at);
    });
  };

  it('is whether the count begins at it, and how it would be where nothing was said by hand', () => {
    const of: Numbering = { ...lines, every: 2, again: 'passage' };
    const said = (s: NumbersSaid['L']) => ({ w: 'a', s: { L: s } });
    expect(
      told(
        [
          { k: 'line', l: ['a', 'b', said({ counted: false }), said({ shown: true })] },
          { k: 'line', new: true, l: [said({ again: false }), said({ again: true })] },
          { k: 'direction', l: [said({ counted: true })] },
          { k: 'line', l: [said({ joined: true }), said({ number: '*' })] },
        ],
        of,
      ),
    ).toEqual(['bC-B', '-CS-', '-C--', '-C--', '-CSB', 'bC--', '--S-', '-C--', '-CS-']);
  });
});

describe('the paragraphs of a text', () => {
  it('are those that something can be said of, each with the way to it', () => {
    const texts: Short[] = [
      { l: ['a'] },
      { left: [{ l: ['b'] }], right: [{ l: ['c'] }, { l: ['d'] }] },
      { cells: [[[{ l: ['e'] }], [{ figure: true }, { l: ['f'] }]]] },
    ];
    const blocks = texts.map(blockOf);
    const all: Block[] = [...blocks, { kind: 'row', items: [blocks[2], blocks[0]] }];
    const got = [...paragraphsOf(all)].map(({ p, steps, inTable }) => {
      const [text] = p.content as { text: string }[];
      return `${text.text} ${JSON.stringify(steps)}${inTable ? ' table' : ''}`;
    });
    const of: Numbering = { ...lines, kinds: { table: true } };
    const here = [{ n: 0, of }];
    const { numbers } = countText(unitsOf(all, false, here), here);
    expect(got.map((one) => one.split(' ')[1])).toEqual(
      numbers.map(({ spot }) => JSON.stringify(spot.steps)),
    );
    expect(got.filter((one) => one.endsWith('table')).map((one) => one[0])).toEqual([
      'e',
      'f',
      'e',
      'f',
    ]);
  });

  it('are counted by a numbering where it holds and their kind is ticked', () => {
    const p = (name: string, on?: Record<string, boolean>) => ({ name, numberings: on });
    expect(holdsFor(lines, p('line'))).toBe(true);
    expect(holdsFor(lines, p('speaker'))).toBe(false);
    expect(holdsFor(lines, p('speaker', { L: true }))).toBe(false);
    expect(holdsFor(lines, p('line', { L: false }))).toBe(false);
    const chosen: Numbering = { ...lines, chosen: true };
    expect([holdsFor(chosen, p('line')), holdsFor(chosen, p('line', { L: true }))]).toEqual([
      false,
      true,
    ]);
    expect(holdsFor({ ...chosen, kinds: { line: false } }, p('line', { L: true }))).toBe(false);
    expect(holdsFor(lines, p('line'), true)).toBe(false);
    expect(holdsFor(chosen, p('line', { L: true }), true)).toBe(false);
    expect([holdsFor(places, p('speaker')), holdsFor(places, p('text', { P: false }))]).toEqual([
      true,
      false,
    ]);
  });
});

it('the count of a text that comes to the same says that what follows is as it was', () => {
  const here = [{ n: 0, of: lines }];
  const after = (l: string[]) =>
    countText(unitsOf([blockOf({ l })], false, here), here, NOTHING_COUNTED).after;
  expect(sameCounted(after(['a', 'b']), after(['c', 'd']))).toBe(true);
  expect(sameCounted(after(['a', 'b']), after(['a']))).toBe(false);
});
