import { describe, expect, it } from 'vitest';
import type { Numbering } from '$lib/api/numberings';
import type { Block, Inline } from '$lib/api/text';
import { writeBody } from './blocks';
import { goOnInRest, shareNumberings } from './changing/numberings-moved';
import { countText, NOTHING_COUNTED, unitsOf } from './numberings';
import { holding, numberingsReaching } from './numberings-reach';
import { Project } from './project.svelte';
import { linemark, paragraph } from './text';
import { PROJECT } from './types';

const words = (text: string, marks = {}): Inline => ({ kind: 'text', text, marks });
const br: Inline = { kind: 'break' };
const place = (numbering: string, number?: string): Inline => ({
  ...{ kind: 'place', numbering },
  ...(number ? { said: { number } } : {}),
});

const LINES: Omit<Numbering, 'id'> = { numbers: 'lines', every: 1 };
const CHAPTER: Omit<Numbering, 'id'> = { numbers: 'places', name: 'Chapter' };
const verseOf = (at: string): Omit<Numbering, 'id'> => ({
  ...{ numbers: 'places', name: 'Verse', again: { at } },
  refers: `%{${at}}:%n`,
});

/** A project with elements under the top, each with a text and numberings. */
function project(...elements: { text: Block[]; own?: Numbering[] }[]) {
  const p = new Project(null);
  p.begin('A project');
  const ids = elements.map(({ text, own }) => {
    const id = p.addChild(PROJECT, { title: '' })!;
    writeBody(p.fragment(id, 'body')!, text);
    if (own) p.addNumberings(id, own);
    return id;
  });
  p.undoManager.clear();
  return { p, ids };
}

/** The numbers printed in a text, those of each numbering by its id. */
function numbersIn(p: Project, id: string): Record<string, string[]> {
  const here = holding(numberingsReaching(p, id)).map(({ of }, n) => ({ n, of }));
  const { numbers } = countText(unitsOf(p.blocksOf(id), false, here), here, NOTHING_COUNTED);
  const out: Record<string, string[]> = {};
  for (const { n, printed } of numbers)
    if (printed !== null) (out[here[n].of.id] ??= []).push(printed);
  return out;
}

const poem = (first: string) => [
  paragraph([linemark({ numbers: { [first]: { number: '312' } } }), words('a'), br, words('b')]),
];

describe('the numbers of a text that is joined to another', () => {
  it('stay, by a numbering that is turned on for its paragraphs alone', () => {
    const { p, ids } = project(
      { text: [paragraph([words('prose')])] },
      { text: poem('L'), own: [{ ...LINES, id: 'L' }] },
    );
    const [into, from] = ids;
    p.moveText(from, into);
    p.remove([from]);
    expect(numbersIn(p, into)).toEqual({ L: ['312', '313'] });
    expect(p.node(into)!.numberings).toEqual([{ ...LINES, id: 'L', chosen: true }]);
    p.undo();
    expect(numbersIn(p, from)).toEqual({ L: ['312', '313'] });
    expect(p.node(into)!.numberings).toEqual([]);
  });

  it('are those of a numbering that says the same, also where one begins again at another', () => {
    const wrath = { target: { id: 'wrath' } };
    const verses = (c: string, v: string): Block[] => [
      paragraph([place(c, '3'), place(v), words('a', wrath), place(v), words('b')]),
    ];
    const own = (c: string, v: string) => [
      { ...verseOf(c), id: v },
      { ...CHAPTER, id: c },
    ];
    const { p, ids } = project(
      { text: verses('c1', 'v1'), own: own('c1', 'v1') },
      { text: verses('c2', 'v2'), own: own('c2', 'v2') },
      {
        text: [
          paragraph([
            { kind: 'crossref', target: 'wrath', form: 'numbering', numbering: 'v2' },
            place('v2'),
          ]),
        ],
      },
    );
    const [into, from, other] = ids;
    p.setTitle(from, 'Second');
    const kept = p.joinElements([into, from])!;
    expect(kept).toBe(into);
    expect(p.node(into)!.numberings.map(({ id }) => id)).toEqual(['v1', 'c1']);
    expect(numbersIn(p, into)).toEqual({ c1: ['3', '3'], v1: ['1', '2', '1', '2'] });
    // What pointed to words of it by its number does so still, and nothing else of the other text is touched.
    expect((p.blocksOf(other)[0] as Extract<Block, { kind: 'paragraph' }>).content).toEqual([
      { kind: 'crossref', target: 'wrath', form: 'numbering', numbering: 'v1' },
      place('v2'),
    ]);
  });

  it('are none where it had none, and none of those that reach both is taken along', () => {
    const { p, ids } = project({ text: poem('L') }, { text: poem('L') });
    const [into, from] = ids;
    p.addNumberings(PROJECT, [{ ...LINES, id: 'L' }]);
    p.turnNumbering(from, 'L', false);
    expect(p.removeKeeping(from)).toBe(into);
    expect(numbersIn(p, into)).toEqual({ L: ['312', '313'] });
    expect(p.node(into)!.numberings).toEqual([]);
    // One under the element that has it is reached by it already.
    const made = p.textToElement(into)!;
    expect(numbersIn(p, made)).toEqual({ L: ['312', '313'] });
    expect(p.node(made)!.numberings).toEqual([]);
  });
});

describe('a numbering that was started in an element before', () => {
  const begun = { ...paragraph([words('a')]), numberings: { L: { from: true } } };
  const started = (...texts: Block[][]) => {
    const made = project({ text: [begun] }, ...texts.map((text) => ({ text })));
    made.p.addNumberings(PROJECT, [{ ...LINES, id: 'L', chosen: true }]);
    return made;
  };

  it('has a line that is divided be one still', () => {
    const { p, ids } = started([paragraph([words('of the')])], [paragraph([words('sea')])]);
    const [, first, rest] = ids;
    const whole = [paragraph([words('of the sea')])];
    goOnInRest(p, first, rest, whole, numberingsReaching(p, first));
    const joined = linemark({ numbers: { L: { joined: true } } });
    expect(p.blocksOf(rest)).toEqual([paragraph([joined, words('sea')])]);
  });

  it('is stopped for a text that it was turned off for, where that is joined to one that it is on in', () => {
    const { p, ids } = started([paragraph([words('b')])], [paragraph([words('c')])]);
    const [, into, from] = ids;
    p.turnNumbering(from, 'L', false);
    p.moveText(from, into);
    expect(p.blocksOf(into)).toMatchObject([
      ...[{ content: [{ text: 'b' }] }, { numberings: { L: { from: false, after: true } } }],
    ]);
  });
});

describe('an element that is divided', () => {
  it('is numbered in both its parts, and as before where they are joined again', () => {
    const { p, ids } = project({ text: poem('L'), own: [{ ...LINES, id: 'L' }] });
    const [whole] = ids;
    p.addNumberings(PROJECT, [{ ...CHAPTER, id: 'c' }]);
    p.turnNumbering(whole, 'c', false);
    const part = p.addSibling(whole)!;
    writeBody(p.fragment(part, 'body')!, [paragraph([words('c')])]);
    shareNumberings(p, whole, part);
    expect(numbersIn(p, part)).toEqual({ L: ['1'] });
    expect(p.node(part)!.numberingsOff).toEqual(['c']);
    p.moveText(part, whole);
    expect(numbersIn(p, whole)).toEqual({ L: ['312', '313', '314'] });
    expect(p.node(whole)!.numberings).toEqual([{ ...LINES, id: 'L' }]);
    // What is made under it is reached by its numberings.
    const under = p.addChild(whole)!;
    shareNumberings(p, whole, under);
    expect(p.node(under)!.numberings).toEqual([]);
  });

  it('has a count go on from the one part into the other by itself, and lets go of what said so by hand once they are joined', () => {
    const lines = (...given: Inline[][]): Block[] => given.map((line) => paragraph(line, 'line'));
    const ofType: Numbering[] = [{ ...LINES, id: 'T', again: 'start' }];
    const whole = lines([words('a')], [words('b')], [words('c')]);
    const { p, ids } = project({ text: lines([words('a')]) }, { text: lines([words('c')]) });
    const [first, rest] = ids;
    p.addNumberings(PROJECT, [{ id: 'S', numbers: 'page-lines', again: 'start' }]);
    goOnInRest(p, first, rest, whole, numberingsReaching(p, first, ofType));
    // A stretch goes on from the text of one element into that of the next: nothing is said for that.
    expect(p.blocksOf(rest)).toEqual(lines([words('c')]));
    const at = { element: rest, steps: [{ block: 0 }], at: 0 };
    p.sayNumber(at, { id: 'T', numbers: 'lines' }, { again: false });
    const mark = linemark({ numbers: { T: { again: false } } });
    expect(p.blocksOf(rest)).toEqual(lines([mark, words('c')]));
    p.moveText(rest, first, { ofType });
    expect(p.blocksOf(first)).toEqual(lines([words('a')], [words('c')]));
  });
});
