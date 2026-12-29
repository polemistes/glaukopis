import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import type { Numbering } from '$lib/api/numberings';
import type { Block, Inline } from '$lib/api/text';
import { writeBody } from './blocks';
import { buildDocument } from './document';
import { formOf } from './form';
import { holding, numberingsReaching } from './numberings-reach';
import { Project } from './project.svelte';
import { linemark, paragraph } from './text';
import { PROJECT } from './types';

const words = (text: string, marks = {}): Inline => ({ kind: 'text', text, marks });
const br: Inline = { kind: 'break' };
const place = (numbering: string, said?: object): Inline => ({
  kind: 'place',
  numbering,
  ...(said ? { said } : {}),
});

/** A project with these elements under the top, each with a text. */
function project(...texts: Block[][]) {
  const p = new Project(null);
  p.begin('A project');
  const ids = texts.map((blocks) => {
    const id = p.addChild(PROJECT, { title: 'One' })!;
    writeBody(p.fragment(id, 'body')!, blocks);
    return id;
  });
  p.undoManager.clear();
  return { p, ids, one: ids[0] };
}

const at = (element: string, letter: number, block = 0) => ({
  element,
  steps: [{ block }],
  at: letter,
});
/** What stands in a paragraph, with words that look alike and stand together as one, as an editor has them. */
function contentOf(p: Project, id: string, block = 0): Inline[] {
  const out: Inline[] = [];
  for (const i of (p.blocksOf(id)[block] as Extract<Block, { kind: 'paragraph' }>).content) {
    const last = out.at(-1);
    const same = last?.kind === 'text' && i.kind === 'text' && alike(last.marks, i.marks);
    if (same) out[out.length - 1] = { ...last, text: last.text + i.text };
    else out.push(i);
  }
  return out;
}
const alike = (a: object, b: object) => JSON.stringify(a) === JSON.stringify(b);

describe('the numberings of an element', () => {
  it('are added, changed, put in another order and taken away, each as one step', () => {
    const { p, one } = project([paragraph([words('a')])]);
    const [a, b] = [{ numbers: 'lines' } as const, { numbers: 'places' } as const].map((draft) =>
      p.addNumbering(one, draft)!,
    );
    expect(p.node(one)?.numberings).toEqual([
      { id: a, numbers: 'lines' },
      { id: b, numbers: 'places' },
    ]);
    // An earlier version does not open what it would take the numbers out of.
    expect(formOf(p.doc)).toBe(8);
    p.changeNumbering(one, a, { every: 10, text: '[%n]', position: 'right' });
    expect(p.node(one)?.numberings[0]).toMatchObject({ every: 10, text: '[%n]' });
    p.changeNumbering(one, a, { every: undefined, text: '' });
    expect(p.node(one)?.numberings[0]).toEqual({ id: a, numbers: 'lines', position: 'right' });
    p.orderNumberings(one, [b, a]);
    expect(p.node(one)?.numberings.map((n) => n.id)).toEqual([b, a]);
    // What is written in the element makes no other list of them, by which the count knows that they are as they were.
    const list = p.node(one)!.numberings;
    writeBody(p.fragment(one, 'body')!, [paragraph([words('b')])]);
    expect(p.node(one)!.numberings).toBe(list);
    p.checkpoint();
    p.removeNumbering(one, b);
    expect(p.node(one)?.numberings.map((n) => n.id)).toEqual([a]);
    p.undo();
    expect(p.node(one)?.numberings.map((n) => n.id)).toEqual([b, a]);
  });

  it('leave nothing in the texts when they are taken away', () => {
    const { p, ids } = project(
      [paragraph([linemark({ numbers: { N: { number: '3' }, M: { shown: true } } }), words('a')])],
      [
        {
          ...paragraph([linemark({ numbers: { N: { joined: true } } }), place('N'), words('b')]),
          numberings: { N: { from: true, after: false } },
        },
      ],
    );
    p.addNumberings(PROJECT, [{ id: 'N', numbers: 'lines' }]);
    p.turnNumbering(ids[1], 'N', false);
    p.removeNumbering(PROJECT, 'N');
    expect(contentOf(p, ids[0])).toEqual([
      linemark({ numbers: { M: { shown: true } } }),
      words('a'),
    ]);
    expect(p.blocksOf(ids[1])).toEqual([paragraph([words('b')])]);
    expect(p.node(ids[1])?.numberingsOff).toEqual([]);
    p.undo();
    expect(contentOf(p, ids[1])[1]).toEqual(place('N'));
  });

  it('can come to belong to one over it, and say the same there', () => {
    const { p, one } = project([paragraph([words('a')])]);
    const id = p.addNumbering(one, { numbers: 'paragraphs' })!;
    p.moveNumbering(one, id, PROJECT);
    expect(p.node(one)?.numberings).toEqual([]);
    expect(p.node(PROJECT)?.numberings).toEqual([{ id, numbers: 'paragraphs' }]);
  });
});

describe('where a numbering holds', () => {
  const N = { id: 'N', numbers: 'lines' } as const;

  it('is the element and all under it, but where it is turned off', () => {
    const { p, ids } = project([], []);
    const under = p.addChild(ids[1], { title: 'Under' })!;
    p.addNumberings(PROJECT, [N]);
    p.turnNumbering(ids[1], 'N', false);
    const ofType: Numbering[] = [{ id: 'T', numbers: 'page-lines' }];
    const holds = (id: string) =>
      holding(numberingsReaching(p, id, ofType)).map((one) => one.of.id);
    expect([ids[0], ids[1], under].map(holds)).toEqual([['T', 'N'], ['T'], ['T']]);
    // What it was turned off for can have one of its own of the same name.
    p.addNumberings(under, [{ ...N, every: 1 }]);
    expect(holds(under)).toEqual(['T', 'N']);
    p.turnNumbering(ids[1], 'N', true);
    expect(holds(ids[1])).toEqual(['T', 'N']);
  });

  it('is not what only a box shows', () => {
    const { p, one } = project([]);
    p.addNumberings(PROJECT, [N]);
    p.addNumberings(one, [{ id: 'O', numbers: 'lines' }]);
    const ofType: Numbering[] = [{ id: 'T', numbers: 'page-lines' }];
    expect(numberingsReaching(p, one, ofType, one).map((reached) => reached.of.id)).toEqual(['O']);
  });

  it('is handed over with the document', () => {
    const { p, ids } = project([paragraph([words('a')])], [paragraph([words('b')])]);
    p.addNumberings(PROJECT, [N]);
    p.addNumberings(ids[1], [{ ...N, every: 1 }]);
    const { sections, numberings } = buildDocument(p, PROJECT);
    expect(numberings).toEqual([
      { ...N, key: `${PROJECT}/N` },
      { ...N, every: 1, key: `${ids[1]}/N` },
    ]);
    expect(sections.map(({ numbered, numbersOff }) => [numbered, numbersOff])).toEqual([
      [[`${PROJECT}/N`], ['N']],
      [[`${ids[1]}/N`], ['N']],
    ]);
  });
});

describe('what is said of a number by hand', () => {
  const L = { id: 'L', numbers: 'lines' } as const;
  const P = { id: 'P', numbers: 'places' } as const;

  it('stands at the line that the place is in, and is let go when it says nothing more', () => {
    const { p, one } = project([paragraph([words('ab'), br, words('cd')])]);
    p.sayNumber(at(one, 4), L, { number: '7' });
    expect(contentOf(p, one)).toEqual([
      words('ab'),
      br,
      linemark({ numbers: { L: { number: '7' } } }),
      words('cd'),
    ]);
    p.sayNumber(at(one, 3), L, { shown: false });
    p.sayNumber(at(one, 0), { id: 'M', numbers: 'paragraphs' }, { joined: true });
    expect(contentOf(p, one)[0]).toEqual(linemark({ numbers: { M: { joined: true } } }));
    expect(contentOf(p, one)[3]).toEqual(
      linemark({ numbers: { L: { number: '7', shown: false } } }),
    );
    p.sayNumber(at(one, 4), L, { number: undefined });
    p.sayNumber(at(one, 4), L, null);
    expect(contentOf(p, one).slice(1)).toEqual([words('ab'), br, words('cd')]);
  });

  it('is read back where it was said', () => {
    const { p, one } = project([paragraph([words('ab'), br, words('cd'), place('P')])]);
    p.sayNumber(at(one, 4), L, { number: '7' });
    p.sayNumber(at(one, 6), P, { shown: true });
    expect([at(one, 1), at(one, 5)].map((spot) => p.numberSaid(spot, L))).toEqual([
      null,
      { number: '7' },
    ]);
    expect([at(one, 6), at(one, 5)].map((spot) => p.numberSaid(spot, P))).toEqual([
      { shown: true },
      null,
    ]);
  });

  it('is said beside what else the mark of a line says', () => {
    const { p, one } = project([
      paragraph([linemark({ margin: 'ia.', indent: 2 }), words('ab'), br, words('cd')]),
    ]);
    p.sayNumber([at(one, 0), at(one, 5)], L, { counted: false });
    expect(contentOf(p, one)).toEqual([
      linemark({ margin: 'ia.', indent: 2, numbers: { L: { counted: false } } }),
      words('ab'),
      br,
      linemark({ numbers: { L: { counted: false } } }),
      words('cd'),
    ]);
    p.sayNumber(at(one, 0), L, null);
    expect(contentOf(p, one)[0]).toEqual(linemark({ margin: 'ia.', indent: 2 }));
  });

  it('is said of a number at a place, which is put among the words and keeps how they look', () => {
    const { p, one } = project([paragraph([words('ab', { em: {} }), words('cd')])]);
    p.putPlace(at(one, 1), 'P');
    p.putPlace(at(one, 4), 'P', { number: '17a' });
    expect(contentOf(p, one)).toEqual([
      words('a', { em: {} }),
      place('P'),
      words('b', { em: {} }),
      words('c'),
      place('P', { number: '17a' }),
      words('d'),
    ]);
    p.sayNumber(at(one, 1), P, { number: '3' });
    p.sayNumber(at(one, 4), P, null);
    p.movePlace(at(one, 1), at(one, 6), 'P');
    expect(contentOf(p, one)).toEqual([
      words('ab', { em: {} }),
      words('c'),
      place('P'),
      words('d'),
      place('P', { number: '3' }),
    ]);
    p.takePlace(at(one, 3), 'P');
    expect(contentOf(p, one).map((i) => i.kind)).toEqual(['text', 'text', 'place']);
  });

  it('is put in a text in which nothing was written yet', () => {
    const { p } = project();
    const id = p.addChild(PROJECT, { title: 'New' })!;
    expect(p.fragment(id, 'body')!.length).toBe(0);
    expect(p.putPlace(at(id, 0), 'P')).toBe(true);
    expect(p.blocksOf(id)).toEqual([paragraph([place('P')])]);
    expect(p.takesPlace(at(id, 0, 1))).toBe(false);
  });

  it('is put after the mark of the line that begins there, which says as much as it did', () => {
    const { p, one } = project([paragraph([linemark({ indent: 2 }), words('ab')])]);
    p.putPlace(at(one, 0), 'P');
    p.sayNumber(at(one, 0), { id: 'G', numbers: 'page-lines' }, { number: '4' });
    expect(contentOf(p, one)).toEqual([
      linemark({ indent: 2 }),
      place('G', { number: '4' }),
      place('P'),
      words('ab'),
    ]);
  });

  it('is said of a line of the page at the word that it began with', () => {
    const { p, one } = project([paragraph([words('ab cd')])]);
    const G = { id: 'G', numbers: 'page-lines' } as const;
    p.sayNumber(at(one, 3), G, { number: '40' });
    expect(contentOf(p, one)[1]).toEqual(place('G', { number: '40' }));
    p.sayNumber(at(one, 3), G, null);
    expect(contentOf(p, one).map((i) => i.kind)).not.toContain('place');
  });

  it('takes the place of what was typed', () => {
    const { p, one } = project([
      paragraph([words('[1]a [2]b')]),
      paragraph([words('5 c'), br, words('d 6')]),
    ]);
    const typed = (from: number, to: number, number: string, block = 0) => ({
      ...at(one, from, block),
      to,
      said: { number },
    });
    p.checkpoint();
    p.placesForTyped([typed(0, 3, '1'), typed(5, 8, '2')], P);
    expect(contentOf(p, one)).toEqual([
      place('P', { number: '1' }),
      words('a '),
      place('P', { number: '2' }),
      words('b'),
    ]);
    p.placesForTyped([typed(0, 2, '5', 1), typed(5, 7, '6', 1)], L);
    expect(contentOf(p, one, 1)).toEqual([
      linemark({ numbers: { L: { number: '5' } } }),
      words('c'),
      br,
      linemark({ numbers: { L: { number: '6' } } }),
      words('d'),
    ]);
  });

  it('leaves the words about several that were typed in one line as they are', () => {
    const { p, one } = project([paragraph([words('a'), br, words('[5] b [7]')])]);
    const typed = (from: number, to: number) => ({ ...at(one, from), to, said: { number: '7' } });
    p.placesForTyped([typed(2, 6), typed(7, 11)], L);
    expect(contentOf(p, one)).toEqual([
      words('a'),
      br,
      linemark({ numbers: { L: { number: '7' } } }),
      words('b'),
    ]);
  });

  it('is said of another line than the one that it was typed in, as that stands once all are gone', () => {
    const { p, one } = project([paragraph([words('[5]'), br, words('b [6] c'), br, words('d')])]);
    const typed = (from: number, to: number, said: number, number: string) => ({
      ...{ ...at(one, from), to, said: { number } },
      saidAt: { steps: at(one, 0).steps, at: said },
    });
    p.placesForTyped([typed(0, 3, 1, '5'), typed(6, 10, 5, '6')], L);
    const said = (number: string) => linemark({ numbers: { L: { number } } });
    const lines = [br, said('5'), words('b c'), br, said('6'), words('d')];
    expect(contentOf(p, one)).toEqual(lines);
    p.undo();
    const place = (number: string) => ({ kind: 'place', numbering: 'G', said: { number } });
    p.placesForTyped([typed(0, 3, 1, '5'), typed(6, 10, 3, '6')], {
      id: 'G',
      numbers: 'page-lines',
    });
    expect(contentOf(p, one)).toEqual([
      br,
      place('5'),
      words('b '),
      place('6'),
      words('c'),
      br,
      words('d'),
    ]);
  });

  it('comes over to another who has the project, as it is', () => {
    const { p, one } = project([paragraph([words('abcd')])]);
    p.putPlace(at(one, 2), 'P', { number: '9' });
    const steps = [{ block: 0 }];
    p.turnNumberingAt(one, 'P', [{ steps, from: false, after: true }]);
    const other = new Project(null);
    Y.applyUpdate(other.doc, Y.encodeStateAsUpdate(p.doc));
    expect(other.blocksOf(one)).toEqual(p.blocksOf(one));
    expect(p.blocksOf(one)[0]).toMatchObject({ numberings: { P: { from: false, after: true } } });
    // What is said no more goes, and what is left out stays.
    p.turnNumberingAt(one, 'P', [{ steps, from: null }]);
    expect(p.blocksOf(one)[0]).toMatchObject({ numberings: { P: { after: true } } });
    p.turnNumberingAt(one, 'P', [{ steps, after: null }]);
    expect(p.blocksOf(one)[0]).not.toHaveProperty('numberings');
  });
});
