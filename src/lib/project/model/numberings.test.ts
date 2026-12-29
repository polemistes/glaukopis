import { describe, expect, it } from 'vitest';
import lists from '../../../../tests/numberings.json';
import type { Numbering, NumberingsTurned, NumbersSaid } from '$lib/api/numberings';
import type { Step } from '$lib/api/pages';
import type { Block, Inline, TableCell } from '$lib/api/text';
import { KINDS } from '$lib/document/typed';
import {
  countsFor,
  countText,
  NOTHING_COUNTED,
  numberAfter,
  onBefore,
  paragraphsOf,
  readNumber,
  refersAt,
  sameCounted,
  standingIn,
  unitsOf,
  writeNumber,
} from './numberings';
import { turnedFor } from './numberings-turned';
import { linemark, paragraph } from './text';

interface Line {
  w: string;
  s: NumbersSaid;
}
interface Short {
  k?: string;
  l?: (string | Line)[];
  /** Where numberings are started and stopped at it. */
  turn?: NumberingsTurned;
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
  return { ...paragraph(content, short.k), ...(short.turn ? { numberings: short.turn } : {}) };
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
        const found = unitsOf(text.map(blockOf), heading, here, KINDS, counted);
        const { numbers, after } = countText(found, here, counted);
        said.push({ ...found, numbers, before: counted });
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
    const { numbers } = countText(unitsOf([block], false, here, KINDS), here);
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
    const { numbers } = countText(unitsOf(texts.map(blockOf), false, here, KINDS), here);
    return numbers.map(({ begins, usually }) => {
      const says = (one: string, is: unknown) => (is ? one : '-');
      const { counted, shown, begins: at } = usually!;
      return says('b', begins) + says('C', counted) + says('S', shown) + says('B', at);
    });
  };

  it('is whether the count begins at it, and how it would be where nothing was said by hand', () => {
    const of: Numbering = { ...lines, every: 2, again: 'start', kinds: { direction: false } };
    const said = (s: NumbersSaid['L']) => ({ w: 'a', s: { L: s } });
    const start = { L: { from: true } };
    expect(
      told(
        [
          { k: 'line', l: ['a', 'b', said({ counted: false }), said({ shown: true })] },
          { k: 'line', turn: start, l: [said({ again: false }), said({ again: true })] },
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
    const { numbers } = countText(unitsOf(all, false, here, KINDS), here);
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

  it('are counted by a numbering whatever their kind, where it does not say otherwise, and what stands in a table where that is ticked', () => {
    const p = (name: string) => ({ name });
    expect([
      countsFor(lines, p('line'), false, KINDS),
      countsFor(lines, p('speaker'), false, KINDS),
    ]).toEqual([true, true]);
    expect(countsFor({ ...lines, kinds: { line: false } }, p('line'), false, KINDS)).toBe(false);
    // A caption belongs to what it stands at, and is counted where it is ticked; what is not printed never is.
    expect([
      countsFor(lines, p('caption'), false, KINDS),
      countsFor(lines, p('table-caption'), false, KINDS),
    ]).toEqual([false, false]);
    expect(countsFor({ ...lines, kinds: { caption: true } }, p('caption'), false, KINDS)).toBe(
      true,
    );
    expect(countsFor({ ...lines, kinds: { draft: true } }, p('draft'), false, KINDS)).toBe(false);
    expect(countsFor(lines, p('line'), true, KINDS)).toBe(false);
    expect(countsFor({ ...lines, kinds: { table: true } }, p('line'), true, KINDS)).toBe(true);
    // A number at a place stands wherever it was put.
    expect([
      countsFor(places, p('speaker'), false, KINDS),
      countsFor(places, p('text'), true, KINDS),
    ]).toEqual([true, true]);
  });
});

describe('where a numbering is on', () => {
  const at = (texts: Short[], of: Numbering, before = onBefore({ n: 0, of })) =>
    [...standingIn(texts.map(blockOf), of, before)]
      .map((one) => [one.before, one.on, one.after].map((is) => (is ? '+' : '-')).join(''))
      .join(' ');

  it('is from each start to the next stop, from the top of its element where nothing else is said', () => {
    const texts: Short[] = [
      { l: ['a'] },
      { l: ['b'], turn: { L: { from: false } } },
      { l: ['c'], turn: { L: { from: true, after: false } } },
      { l: ['d'], turn: { L: { after: true } } },
      { l: ['e'] },
    ];
    expect(at(texts, lines)).toBe('+++ +-- -+- --+ +++');
    expect(at(texts, { ...lines, chosen: true })).toBe('--- --- -+- --+ +++');
    // What is said of another numbering says nothing of this one.
    expect(at(texts, { ...lines, id: 'M' })).toBe('+++ +++ +++ +++ +++');
  });

  it('is in one of two texts side by side as where the two stand, and what is said in it holds to its end', () => {
    const texts: Short[] = [
      { l: ['a'] },
      { left: [{ l: ['b'], turn: { L: { from: false } } }, { l: ['c'] }], right: [{ l: ['d'] }] },
      { l: ['e'], turn: { L: { from: false } } },
      { left: [{ l: ['f'] }], right: [{ l: ['g'], turn: { L: { from: true } } }] },
      { l: ['h'] },
    ];
    expect(at(texts, lines)).toBe('+++ +-- --- +++ +-- --- -++ ---');
  });

  it('goes on from the text of one element into that of the next', () => {
    const here = [{ n: 0, of: { ...lines, chosen: true as const } }];
    const first = [blockOf({ l: ['a'] }), blockOf({ l: ['b'], turn: { L: { from: true } } })];
    const found = unitsOf(first, false, here, KINDS);
    const { after } = countText(found, here);
    expect([onBefore(here[0]), onBefore(here[0], after)]).toEqual([false, true]);
    expect(unitsOf([blockOf({ l: ['c'] })], false, here, KINDS, after).units[0].holds).toBe(true);
    expect(unitsOf([blockOf({ l: ['c'] })], false, here, KINDS).units[0].holds).toBe(false);
  });
});

describe('what is said so that a numbering is on or off for some paragraphs', () => {
  const ways = (...blocks: number[]) => blocks.map((block) => [{ block }]);
  const five: Short[] = ['a', 'b', 'c', 'd', 'e'].map((word) => ({ l: [word] }));
  /** The text with what is said laid over it, as the numbering then stands at each paragraph. */
  const turned = (texts: Short[], before: boolean, said: ReturnType<typeof turnedFor>) => {
    const next = texts.map((one, block) => {
      const its = said.find(({ steps }) => JSON.stringify(steps) === JSON.stringify([{ block }]));
      if (!its) return one;
      const now: Record<string, boolean> = { ...one.turn?.L };
      for (const where of ['from', 'after'] as const)
        if (its[where] === null) delete now[where];
        else if (its[where] !== undefined) now[where] = its[where];
      return { ...one, turn: Object.keys(now).length ? { L: now } : undefined };
    });
    const on = [...standingIn(next.map(blockOf), lines, before)].map((one) => (one.on ? '+' : '-'));
    return [on.join(''), next.map((one) => one.turn?.L ?? null)] as const;
  };
  const say = (texts: Short[], before: boolean, blocks: number[], on: boolean, exactly: boolean) =>
    turned(
      texts,
      before,
      turnedFor(texts.map(blockOf), lines, before, ways(...blocks), on, exactly),
    );

  it('is a start at the first of them and a stop at the paragraph after the last, for exactly those', () => {
    const [on, said] = say(five, false, [1, 2], true, true);
    expect(on).toBe('-++--');
    expect(said).toEqual([null, { from: true }, null, { from: false }, null]);
  });

  it('is a stop for after the last where no paragraph follows it, so that what comes after the text is as it was', () => {
    const [on, said] = say(five, false, [3, 4], true, true);
    expect(on).toBe('---++');
    expect(said).toEqual([null, null, null, { from: true }, { after: false }]);
    const last = said.at(-1)!;
    expect(last).toEqual({ after: false });
  });

  it('is a stop and a start about them where it is turned off for some of a stretch', () => {
    const [on, said] = say(five, true, [1, 2], false, true);
    expect(on).toBe('+--++');
    expect(said).toEqual([null, { from: false }, null, { from: true }, null]);
    // Off for the last of a text, it is started again for what comes after that.
    expect(say(five, true, [4], false, true)[1].at(-1)).toEqual({ from: false, after: true });
  });

  it('is one start or one stop where it is from a paragraph on, and a stop only where there is something to stop', () => {
    expect(say(five, false, [2], true, false)).toEqual([
      '--+++',
      [null, null, { from: true }, null, null],
    ]);
    expect(say(five, true, [2], false, false)[0]).toBe('++---');
    const started: Short[] = five.map((one, n) =>
      n === 2 ? { ...one, turn: { L: { from: true } } } : one,
    );
    // What was started there is started no more, and nothing is stopped where it was not on.
    expect(say(started, false, [2], false, false)).toEqual([
      '-----',
      [null, null, null, null, null],
    ]);
    // A start where it is on already is another stretch.
    expect(say(five, true, [2], true, false)[1][2]).toEqual({ from: true });
  });

  it('lets go of what was said within them, and leaves what the paragraph after them says itself', () => {
    const texts: Short[] = [
      { l: ['a'], turn: { L: { from: true } } },
      { l: ['b'], turn: { L: { from: false, after: true } } },
      { l: ['c'], turn: { L: { from: false } } },
      { l: ['d'], turn: { L: { from: true } } },
      { l: ['e'] },
    ];
    const [on, said] = say(texts, false, [1, 2], true, true);
    expect(on).toBe('+++++');
    expect(said).toEqual([{ from: true }, { from: true }, null, { from: true }, null]);
  });

  it('is said within one of two texts side by side alone, and nothing at its end', () => {
    const texts: Short[] = [
      { l: ['a'] },
      { left: [{ l: ['b'] }, { l: ['c'] }], right: [{ l: ['d'] }] },
      { l: ['e'] },
    ];
    const side = (block: number) => [{ block: 1 }, { side: 0 }, { block }];
    const blocks = texts.map(blockOf);
    expect(turnedFor(blocks, lines, false, [side(0), side(1)], true, true)).toEqual([
      { steps: side(0), from: true },
    ]);
    // All of it, with the two side by side among it: one start, and one stop after the last.
    const all = [
      [{ block: 0 }],
      side(0),
      side(1),
      [{ block: 1 }, { side: 1 }, { block: 0 }],
      [{ block: 2 }],
    ];
    expect(turnedFor(blocks, lines, false, all, true, true)).toEqual([
      { steps: [{ block: 0 }], from: true },
      { steps: [{ block: 2 }], after: false },
    ]);
  });

  it('is a stop for after a paragraph that a table follows', () => {
    const texts: Short[] = [{ l: ['a'] }, { cells: [[[{ l: ['b'] }]]] }, { l: ['c'] }];
    expect(turnedFor(texts.map(blockOf), lines, false, ways(0), true, true)).toEqual([
      { steps: [{ block: 0 }], from: true, after: false },
    ]);
  });
});

it('the count of a text that comes to the same says that what follows is as it was', () => {
  const here = [{ n: 0, of: lines }];
  const after = (l: string[]) =>
    countText(unitsOf([blockOf({ l })], false, here, KINDS), here, NOTHING_COUNTED).after;
  expect(sameCounted(after(['a', 'b']), after(['c', 'd']))).toBe(true);
  expect(sameCounted(after(['a', 'b']), after(['a']))).toBe(false);
});
