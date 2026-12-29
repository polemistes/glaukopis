import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import type { Block, Inline } from '$lib/api/text';
import { writeBody } from './blocks';
import { Project } from './project.svelte';
import { linemark, paragraph } from './text';
import { PROJECT } from './types';

/** Two who say something of the numbers of a text at once, each in a copy of the document. */

const words = (text: string): Inline => ({ kind: 'text', text, marks: {} });
const br: Inline = { kind: 'break' };
const L = { id: 'L', numbers: 'lines' as const };
const V = { id: 'V', numbers: 'places' as const };

/** Ann's copy and Bo's of a document with one element, `text` in it and two numberings over it; they hear of each other by `meet`. */
function two(text: Block[]) {
  const ann = new Project(null);
  ann.begin('Wrath');
  const at = ann.addChild(PROJECT, { title: 'Scene' })!;
  writeBody(ann.fragment(at, 'body')!, text);
  ann.addNumberings(PROJECT, [L, V]);
  ann.undoManager.clear();
  const bo = new Project(null);
  bo.load(Y.encodeStateAsUpdate(ann.doc), []);
  const meet = () => {
    const [a, b] = [ann, bo].map((p) => Y.encodeStateAsUpdate(p.doc));
    Y.applyUpdate(bo.doc, a, 'remote');
    Y.applyUpdate(ann.doc, b, 'remote');
  };
  /** All that is said of numberings, which is the same in both. */
  const all = () => {
    const [a, b] = [ann, bo].map((p) => ({
      own: p.node(PROJECT)!.numberings,
      ofScene: p.node(at)!.numberings,
      off: p.node(at)!.numberingsOff,
      text: p.blocksOf(at),
    }));
    expect(b).toEqual(a);
    return a;
  };
  const spot = (block: number, letter: number) => ({
    element: at,
    steps: [{ block }],
    at: letter,
  });
  return { ann, bo, at, meet, all, spot };
}

const poem = [
  paragraph([words('ab'), br, linemark({ indent: 1 }), words('cd')], 'line'),
  paragraph([words('ef')], 'line'),
  paragraph([words('gh')], 'line'),
];

describe('two who write at once', () => {
  it('come to the same, with what both said, and each takes back what is theirs', () => {
    const { ann, bo, at, meet, all, spot } = two(poem);
    const before = all();
    ann.sayNumber(spot(0, 0), L, { number: '312' });
    ann.turnNumberingAt(at, 'V', [{ steps: [{ block: 0 }], from: false }]);
    ann.addNumbering(at, { numbers: 'passages' }, 'P');
    ann.putPlace(spot(1, 1), 'V');
    bo.sayNumber(spot(0, 4), L, { shown: true });
    bo.turnNumberingAt(at, 'V', [{ steps: [{ block: 1 }], from: true }]);
    bo.turnNumbering(at, 'L', false);
    bo.changeNumbering(PROJECT, 'L', { every: 1 });
    bo.putPlace(spot(2, 1), 'V', { number: '7' });
    meet();
    const both = {
      own: [{ ...L, every: 1 }, V],
      ofScene: [{ id: 'P', numbers: 'passages' }],
      off: ['L'],
      text: [
        paragraph(
          [
            linemark({ numbers: { L: { number: '312' } } }),
            ...[words('ab'), br],
            linemark({ indent: 1, numbers: { L: { shown: true } } }),
            words('cd'),
          ],
          'line',
          { indent: 0, numberings: { V: { from: false } } },
        ),
        paragraph([words('e'), { kind: 'place' as const, numbering: 'V' }, words('f')], 'line', {
          indent: 0,
          numberings: { V: { from: true } },
        }),
        paragraph(
          [words('g'), { kind: 'place', numbering: 'V', said: { number: '7' } }, words('h')],
          'line',
        ),
      ],
    };
    expect(all()).toEqual(both);

    while (ann.canUndo) ann.undo();
    meet();
    const { own, ofScene, off, text } = all();
    expect({ own, ofScene, off }).toEqual({
      ...before,
      own: both.own,
      off: ['L'],
      text: undefined,
    });
    const [first, second, third] = text as Extract<Block, { kind: 'paragraph' }>[];
    expect([first.numberings, second.numberings]).toEqual([undefined, { V: { from: true } }]);
    expect(first.content.map((i) => (i.kind === 'linemark' ? i.numbers : i.kind))).toEqual([
      ...['text', 'break', { L: { shown: true } }, 'text'],
    ]);
    expect(second.content.some((i) => i.kind === 'place')).toBe(false);
    expect(third).toEqual(both.text[2]);
    while (bo.canUndo) bo.undo();
    meet();
    expect(all()).toEqual(before);
  });

  it('of one line, of one numbering and of one paragraph come to the same', () => {
    const { ann, bo, at, meet, all, spot } = two(poem);
    for (const [who, number, on] of [
      [ann, '10', true],
      [bo, '20', false],
    ] as const) {
      who.sayNumber(spot(0, 0), L, { number });
      who.sayNumber(spot(0, 4), L, { number });
      who.turnNumberingAt(at, 'L', [{ steps: [{ block: 0 }], from: on }]);
      who.changeNumbering(PROJECT, 'L', { name: number });
    }
    meet();
    const { own, text } = all();
    const [{ content, numberings }] = text as Extract<Block, { kind: 'paragraph' }>[];
    const typed = content.flatMap((i) =>
      i.kind === 'linemark' && i.numbers ? [i.numbers.L.number] : [],
    );
    expect(own).toHaveLength(2);
    expect(['10', '20']).toContain(own[0].name);
    expect([true, false]).toContain(numberings!.L.from);
    expect(['10', '20']).toContain(typed.at(-1));
    // What one says after that is said beside what holds.
    ann.sayNumber(spot(1, 0), L, { counted: false });
    bo.sayNumber(spot(1, 0), V, { shown: false });
    meet();
    ann.undo();
    meet();
    all();
  });

  it('each add a numbering to the same element, and both are there, in the same order', () => {
    const { ann, bo, meet, all, spot } = two(poem);
    const ids = () => all().own.map(({ id }) => id);
    bo.addNumbering(PROJECT, { numbers: 'places', name: 'Verse' }, 'B');
    bo.putPlace(spot(1, 1), 'B');
    ann.addNumbering(PROJECT, { numbers: 'passages' }, 'A');
    meet();
    expect(ids()).toEqual(['L', 'V', 'A', 'B']);
    expect(JSON.stringify(all().text)).toContain('"numbering":"B"');
    // Those that came to the same place are put in order, and others among them, as any are.
    ann.checkpoint();
    ann.orderNumberings(PROJECT, ['B', 'L', 'V', 'A']);
    meet();
    expect(ids()).toEqual(['B', 'L', 'V', 'A']);
    ann.undo();
    meet();
    expect(ids()).toEqual(['L', 'V', 'A', 'B']);
    bo.putNumbering(PROJECT, { id: 'C', numbers: 'lines' }, 3);
    meet();
    expect(ids()).toEqual(['L', 'V', 'A', 'C', 'B']);
    ann.undo();
    meet();
    expect(ids()).toEqual(['L', 'V', 'C', 'B']);
    while (bo.canUndo) bo.undo();
    meet();
    expect(ids()).toEqual(['L', 'V']);
  });

  it('add one, change another and put them in another order, and all of it holds', () => {
    const { ann, bo, meet, all } = two(poem);
    const before = all();
    ann.addNumbering(PROJECT, { numbers: 'passages' }, 'P');
    bo.changeNumbering(PROJECT, 'V', { every: 2 });
    bo.checkpoint();
    bo.orderNumberings(PROJECT, ['V', 'L']);
    ann.changeNumbering(PROJECT, 'L', { every: 1 });
    meet();
    const [changedV, changedL] = [
      { ...V, every: 2 },
      { ...L, every: 1 },
    ];
    expect(all().own).toEqual([changedV, changedL, { id: 'P', numbers: 'passages' }]);
    while (ann.canUndo) ann.undo();
    meet();
    expect(all().own).toEqual([changedV, L]);
    while (bo.canUndo) bo.undo();
    meet();
    expect(all()).toEqual(before);
  });

  it('each turn a numbering off for the same element, and both are off', () => {
    const { ann, bo, at, meet, all } = two(poem);
    ann.turnNumbering(at, 'V', false);
    bo.turnNumbering(at, 'L', false);
    meet();
    expect(all().off).toEqual(['L', 'V']);
    ann.undo();
    meet();
    expect(all().off).toEqual(['L']);
    // One is turned on again while another is turned off.
    ann.turnNumbering(at, 'L', true);
    bo.turnNumbering(at, 'V', false);
    meet();
    expect(all().off).toEqual(['V']);
    ann.undo();
    meet();
    expect(all().off).toEqual(['L', 'V']);
  });

  it('take one away and change it: it is gone, and comes back with what was changed', () => {
    const { ann, bo, meet, all, spot } = two(poem);
    ann.putPlace(spot(1, 1), 'V', { number: '7' });
    ann.checkpoint();
    meet();
    const before = all();
    ann.removeNumbering(PROJECT, 'V');
    bo.changeNumbering(PROJECT, 'V', { name: 'Verse' });
    meet();
    expect(all().own).toEqual([L]);
    expect(JSON.stringify(all().text)).not.toContain('"place"');
    ann.undo();
    meet();
    expect(all()).toEqual({ ...before, own: [L, { ...V, name: 'Verse' }] });
    ann.redo();
    meet();
    expect(all().own).toEqual([L]);
  });

  it('do not take away one that they added where another has changed it since', () => {
    const { ann, bo, meet, all } = two(poem);
    ann.addNumbering(PROJECT, { numbers: 'passages' }, 'P');
    ann.addNumbering(PROJECT, { numbers: 'paragraphs' }, 'Q');
    meet();
    bo.changeNumbering(PROJECT, 'P', { name: 'Stanza' });
    meet();
    ann.undo();
    meet();
    expect(all().own).toEqual([L, V, { id: 'P', numbers: 'passages', name: 'Stanza' }]);
  });
});

it('a list of numberings as they were kept before is none, and nothing is written in it', () => {
  const old = new Project(null);
  old.begin('Wrath');
  const list = [{ id: 'O', numbers: 'lines' }];
  old.yNodes.get(PROJECT)!.set('numberings', list);
  old.yNodes.get(PROJECT)!.set('numberingsOff', ['L']);
  const p = new Project(null);
  p.load(Y.encodeStateAsUpdate(old.doc), []);
  expect(p.node(PROJECT)).toMatchObject({ numberings: [], numberingsOff: [] });
  p.addNumberings(PROJECT, [L]);
  p.turnNumbering(PROJECT, 'V', false);
  expect(p.node(PROJECT)).toMatchObject({ numberings: [L], numberingsOff: ['V'] });
  expect(p.yNodes.get(PROJECT)!.get('numberings')).toEqual(list);
  expect(p.yNodes.get(PROJECT)!.get('numberingsOff')).toEqual(['L']);
});
