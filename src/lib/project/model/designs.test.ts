import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import type { Spot } from '$lib/api/pages';
import { makePortable, portable, portableWhole } from '$lib/projects/portable';
import { Project } from './project.svelte';
import { writeBody } from './blocks';
import type { Block } from '$lib/api/text';
import { paragraph } from './text';
import { PROJECT } from './types';

const para = (text: string): Block => ({
  kind: 'paragraph',
  name: 'text',
  indent: 0,
  content: [{ kind: 'text', text, marks: {} }],
});

function project(...texts: string[]): Project {
  const p = new Project(null);
  p.begin('A book');
  const body = p.fragment(PROJECT, 'body')!;
  p.transact(() => writeBody(body, texts.map(para)));
  p.checkpoint();
  return p;
}

/** Two copies of one project, which know of each other's changes when they are told. */
function two(): [Project, Project, () => void] {
  const a = project('One', 'Two');
  const b = new Project(null);
  b.load(Y.encodeStateAsUpdate(a.doc), []);
  const meet = () => {
    Y.applyUpdate(b.doc, Y.encodeStateAsUpdate(a.doc), 'remote');
    Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc), 'remote');
  };
  return [a, b, meet];
}

const at = (block: number, so: number) => ({ steps: [{ block }], at: so });

describe('what a document says of its pages', () => {
  it('is kept at the name of an element also where that is empty, and is there when it is given one', () => {
    const p = project('One');
    const child = p.addChild(PROJECT, { title: '', body: 'It rains.' })!;
    const name = { steps: ['name' as const], at: 0 };
    p.adjust(child, { on: 'paragraph', from: name, said: { numbered: false } });
    expect(p.adjustmentsOf(child)).toMatchObject([{ from: name, said: { numbered: false } }]);
    p.setTitle(child, 'The tides');
    expect(p.adjustmentsOf(child)).toMatchObject([{ from: { steps: ['name'] } }]);
  });

  it('has one thing said of the number of a name, whichever it is said by, beside what else was adjusted of it', () => {
    const p = project('One');
    const child = p.addChild(PROJECT, { title: 'The tides' })!;
    const other = p.addChild(PROJECT, { title: 'The wind' })!;
    const said = (id = child) => p.adjustmentsOf(id).map((one) => one.said);
    expect(p.numberedSaid(child)).toBeNull();
    // Its size, and the form of its number, as the pages say them.
    const name = { on: 'paragraph' as const, from: { steps: ['name' as const], at: 0 } };
    p.adjust(child, { ...name, said: { size: 20, numbered: true, sign: 'I' } });
    expect(p.numberedSaid(child)).toBe(true);
    p.checkpoint();

    p.sayNumbered([child, other], false);
    p.checkpoint();
    expect([said(), said(other)]).toEqual([[{ size: 20, numbered: false }], [{ numbered: false }]]);
    expect([child, other].map((id) => p.numberedSaid(id))).toEqual([false, false]);
    p.undo();
    expect([said(), said(other)]).toEqual([[{ size: 20, numbered: true, sign: 'I' }], []]);

    // One that has a number keeps how it is written; let go, nothing is left but the size.
    p.sayNumbered([child], true);
    expect(said()).toEqual([{ size: 20, numbered: true, sign: 'I' }]);
    p.sayNumbered([child, other], null);
    expect([said(), said(other)]).toEqual([[{ size: 20 }], []]);

    // What was asked of its lines, in the words that it had, is not of the same.
    const words = { words: 'The tides', width: 0, font: 'Alpha', size: 20 };
    const lines = p.adjust(other, { ...name, said: { moreLines: 1 }, asked: words })!;
    p.sayNumbered([other], true);
    expect(p.adjustmentsOf(other)).toHaveLength(2);
    expect(p.adjustmentsOf(other).find((one) => one.id === lines)).toMatchObject({
      said: { moreLines: 1 },
      asked: words,
    });

    // Said by two at once, it is one again.
    p.adjust(child, { ...name, said: { numbered: false, weight: 700 } });
    p.adjust(child, { ...name, said: { numbered: false } });
    p.sayNumbered([child], true);
    const all = said();
    expect(all.filter((one) => 'numbered' in one)).toHaveLength(1);
    expect(Object.assign({}, ...all)).toEqual({ size: 20, weight: 700, numbered: true });
  });

  it('goes from one place to another and back as one step, and forth again', () => {
    const p = project('One', 'Two');
    const said = () => ({
      page: p.adjustmentsOf(PROJECT).length,
      within: 'pages/text/inner' in p.designSaid(PROJECT),
      all: 'pages/text/outer' in p.designSaid(PROJECT),
    });
    const states = [];
    let id: string | null = null;
    const step = (change: () => void) => {
      p.checkpoint();
      p.transact(change);
      p.checkpoint();
      states.push(said());
    };
    states.push(said());
    step(() => p.sayDesign(PROJECT, { 'pages/text/outer': { by: 3 } }));
    step(() => {
      p.sayDesign(PROJECT, { 'pages/text/outer': undefined });
      id = p.adjust(PROJECT, { on: 'page', from: at(0, 0), said: { inner: { by: 3 } } });
    });
    step(() => {
      p.letAdjustmentGo(PROJECT, id!);
      p.sayDesign(PROJECT, { 'pages/text/inner': { by: 3 } });
    });
    step(() => {
      p.sayDesign(PROJECT, { 'pages/text/inner': undefined });
      p.sayDesign(PROJECT, { 'pages/text/outer': { by: 3 } });
    });
    for (const round of [1, 2, 3]) {
      for (let i = states.length - 2; i >= 0; i--) {
        p.undo();
        expect(said(), `undone to ${i} in round ${round}`).toEqual(states[i]);
      }
      for (let i = 1; i < states.length; i++) {
        p.redo();
        expect(said(), `done again to ${i} in round ${round}`).toEqual(states[i]);
      }
    }
  });

  it('is kept change by change, undone as any change, and let go of', () => {
    const p = project('One');
    const before = p.documentsSaid;
    p.sayDesign(PROJECT, { 'styles/text/size': 11, 'pages/text/boxes/head': null });
    expect(p.designSaid(PROJECT)).toEqual({
      'styles/text/size': 11,
      'pages/text/boxes/head': null,
    });
    expect(p.documentsSaid).toBeGreaterThan(before);
    p.checkpoint();
    p.sayDesign(PROJECT, { 'styles/text/size': undefined });
    expect(p.designSaid(PROJECT)).toEqual({ 'pages/text/boxes/head': null });
    expect(p.withinSaid(PROJECT)).toEqual({});
    p.undo();
    expect(p.designSaid(PROJECT)['styles/text/size']).toBe(11);
    p.undo();
    expect(p.designSaid(PROJECT)).toEqual({});
    // Nothing of it is the text's: the text is not read again.
    expect(p.blocksOf(PROJECT)).toHaveLength(1);
  });

  it('has room for what two writers change at once', () => {
    const [a, b, meet] = two();
    a.sayDesign(PROJECT, { 'styles/text/size': 11 });
    b.sayDesign(PROJECT, { 'styles/text/font': 'Alpha' });
    const one = a.adjust(PROJECT, { on: 'paragraph', from: at(0, 0), said: { loose: 1 } });
    const other = b.adjust(PROJECT, { on: 'paragraph', from: at(1, 0), said: { loose: -1 } });
    meet();
    for (const p of [a, b]) {
      expect(p.designSaid(PROJECT)).toEqual({
        'styles/text/size': 11,
        'styles/text/font': 'Alpha',
      });
      expect(p.adjustmentsOf(PROJECT).map((x) => x.id)).toEqual([one, other].sort());
    }
    a.undo();
    meet();
    expect(Object.keys(b.designSaid(PROJECT))).toEqual(['styles/text/font']);
  });

  it('keeps an adjustment at its words, and forgets it with them', () => {
    const [a, b, meet] = two();
    const id = a.adjust(PROJECT, {
      on: 'words',
      from: at(1, 0),
      to: at(1, 3),
      said: { letters: 0.2 },
      asked: { words: 'Two', width: 300, font: 'Alpha', size: 10 },
    })!;
    meet();
    b.transact(() => {
      const before = new Y.XmlElement('paragraph');
      before.insert(0, [new Y.XmlText('New')]);
      b.fragment(PROJECT, 'body')!.insert(0, [before]);
    });
    meet();
    const now = () => a.adjustmentsOf(PROJECT)[0];
    expect(a.blocksOf(PROJECT)).toHaveLength(3);
    expect(now()).toMatchObject({
      id,
      from: at(2, 0),
      to: at(2, 3),
      said: { letters: 0.2 },
    });
    a.checkpoint();
    a.letAdjustmentGo(PROJECT, id);
    expect(now()).toBeUndefined();
    a.undo();
    expect(now().id).toBe(id);
    a.transact(() => a.fragment(PROJECT, 'body')!.delete(2, 1));
    expect(now()).toBeUndefined();
    // A place that is not there is not adjusted.
    expect(a.adjust(PROJECT, { on: 'paragraph', from: at(9, 0), said: {} })).toBeNull();
  });

  it('is kept at a picture or a formula itself, and not at its caption', () => {
    const p = project('One');
    p.transact(() =>
      writeBody(p.fragment(PROJECT, 'body')!, [
        para('One'),
        {
          kind: 'figure',
          id: 'f',
          file: 'f',
          extension: 'png',
          name: '',
          alt: '',
          width: 100,
        },
        paragraph([{ kind: 'text', text: 'The sea', marks: {} }], 'caption'),
        { kind: 'equation', id: 'e', tex: 'a^2' },
      ]),
    );
    const caption: Spot['steps'] = [{ block: 2 }];
    p.adjust(PROJECT, { on: 'picture', from: at(1, 0), said: { width: 90 } }, 'a');
    p.adjust(PROJECT, { on: 'page', from: at(1, 0), said: { width: 400 } }, 'b');
    p.adjust(PROJECT, { on: 'paragraph', from: at(3, 0), said: { size: 9 } }, 'c');
    const said = { steps: caption, at: 0 };
    p.adjust(PROJECT, { on: 'paragraph', from: said, said: { size: 8 } }, 'd');
    expect(p.adjustedIn(PROJECT).map((a) => a.from)).toEqual([
      at(1, 0),
      at(1, 0),
      at(3, 0),
      { steps: caption, at: 0 },
    ]);
    expect(p.lengthOfText(PROJECT, caption)).toBe(7);
    expect(p.lengthOfText(PROJECT, [{ block: 1 }])).toBeNull();
    // Worked out once, until the element is another.
    const before = p.adjustedIn(PROJECT);
    expect(p.adjustedIn(PROJECT)).toBe(before);
    p.transact(() => p.fragment(PROJECT, 'body')!.delete(0, 1));
    expect(p.adjustedIn(PROJECT).map((a) => a.from!.steps[0])).toEqual([
      { block: 0 },
      { block: 0 },
      { block: 2 },
      { block: 1 },
    ]);
  });

  it('is kept at a table itself, whatever comes before it', () => {
    const p = project('One');
    const cell = (text: string) => ({
      content: [para(text)],
      colspan: 1,
      rowspan: 1,
      header: false,
    });
    const table = {
      kind: 'table',
      id: 't',
      rows: [[cell('a'), cell('b')]],
      width: 0,
    } as Block;
    p.transact(() => writeBody(p.fragment(PROJECT, 'body')!, [para('One'), table]));
    const said = { width: { by: -20 }, 'column-2:columnWidth': 40 };
    p.adjust(PROJECT, { on: 'table', from: at(1, 0), said });
    const within: Spot['steps'] = [{ block: 1 }, { cell: [0, 1] }, { block: 0 }];
    p.adjust(PROJECT, { on: 'paragraph', from: { steps: within, at: 0 }, said: {} });
    const now = () => p.adjustedIn(PROJECT).find((a) => a.on === 'table');
    expect(now()).toMatchObject({ from: at(1, 0), said });
    p.transact(() => {
      const body = p.fragment(PROJECT, 'body')!;
      const before = new Y.XmlElement('paragraph');
      before.insert(0, [new Y.XmlText('New')]);
      body.insert(0, [before]);
    });
    expect(now()?.from).toEqual(at(2, 0));
    const q = project('Other');
    const [whole] = makePortable(q, portableWhole(p), { under: PROJECT });
    expect(q.adjustedIn(whole).find((a) => a.on === 'table')).toMatchObject({
      from: at(2, 0),
      said,
    });
    p.transact(() => p.fragment(PROJECT, 'body')!.delete(2, 1));
    expect(now()).toBeUndefined();
  });

  it('tells that it was changed, and a text written does not', () => {
    const p = project('One');
    const now = () => p.pagesChanged;
    const before = now();
    p.transact(() => writeBody(p.fragment(PROJECT, 'body')!, [para('Two')]));
    expect(now()).toBe(before);
    p.checkpoint();
    p.adjust(PROJECT, { on: 'paragraph', from: at(0, 0), said: { size: 9 } });
    expect(now()).toBe(before + 1);
    p.undo();
    expect(now()).toBe(before + 2);
  });

  it('goes with its element to another document, at the same words, under the ids there', () => {
    const p = project('Top');
    const id = p.addChild(PROJECT)!;
    p.transact(() => writeBody(p.fragment(id, 'body')!, [para('One'), para('Two')]));
    const under = p.addChild(id)!;
    const boxed = (of: string) => ({ small: { carries: { element: of }, width: 80 } });
    p.sayDesign(id, {
      [`uses/#${id}`]: { page: 'opening' },
      'styles/text/size': 9,
      'pages/opening': { boxes: boxed(under) },
      'pages/text/boxes/small/carries': { element: under },
    });
    // What holds within it on the pages of the whole is another thing, by the same paths.
    p.sayWithin(id, { 'styles/text/size': 8 });
    p.adjust(id, { on: 'line', from: at(1, 1), said: { spaces: 1 } });

    const q = project('Other');
    const [made] = makePortable(q, portable(p, [id]), { under: PROJECT });
    const child = [...q.nodes.keys()].find((of) => q.node(of)?.parent === made)!;
    expect(q.designSaid(made)).toEqual({
      [`uses/#${made}`]: { page: 'opening' },
      'styles/text/size': 9,
      // A box names the element that came with it, and not the one there.
      'pages/opening': { boxes: boxed(child) },
      'pages/text/boxes/small/carries': { element: child },
    });
    expect(q.withinSaid(made)).toEqual({ 'styles/text/size': 8 });
    expect(q.adjustmentsOf(made)).toMatchObject([
      { on: 'line', from: at(1, 1), said: { spaces: 1 } },
    ]);

    // And of a whole document, which becomes an element.
    p.sayDesign(PROJECT, { 'styles/text/size': 12 });
    const [whole] = makePortable(q, portableWhole(p), { under: PROJECT });
    expect(q.designSaid(whole)).toEqual({ 'styles/text/size': 12 });
  });

  it('goes with a copy of its element in the same document, at the same words of that', () => {
    const p = project('Top');
    const id = p.addChild(PROJECT, { title: 'Tides' })!;
    p.transact(() => writeBody(p.fragment(id, 'body')!, [para('One'), para('Two')]));
    const under = p.addChild(id)!;
    p.sayDesign(id, {
      [`uses/#${id}`]: { page: 'opening' },
      'pages/text/boxes/small/carries': { element: under },
    });
    p.sayWithin(id, { 'styles/text/size': 8 });
    const name = { steps: ['name' as const], at: 0 };
    p.adjust(id, { on: 'words', from: at(1, 1), to: at(1, 3), said: { italic: true } });
    p.adjust(id, { on: 'paragraph', from: name, said: { size: 20 } });
    // Where a page began when the pages were kept says nothing of the copy.
    p.adjust(id, { on: 'kept', from: at(1, 0), said: { page: 2 } });
    p.checkpoint();

    const [copy] = p.copy([id], PROJECT);
    const [child] = p.tree().children.get(copy)!;
    const said = p.adjustmentsOf(copy).map(({ on, from, to, said }) => ({ on, from, to, said }));
    expect(said).toHaveLength(2);
    expect(said).toContainEqual({
      ...{ on: 'words', from: at(1, 1), to: at(1, 3) },
      said: { italic: true },
    });
    expect(said).toContainEqual({ on: 'paragraph', from: name, to: undefined, said: { size: 20 } });
    expect(p.designSaid(copy)).toEqual({
      [`uses/#${copy}`]: { page: 'opening' },
      'pages/text/boxes/small/carries': { element: child },
    });
    expect(p.withinSaid(copy)).toEqual({ 'styles/text/size': 8 });
    expect(p.adjustmentsOf(id)).toHaveLength(3);
    p.undo();
    expect(p.node(copy)).toBeUndefined();
    p.redo();
    expect(p.adjustmentsOf(copy)).toHaveLength(2);
  });

  it('a box that was drawn is another in each copy, since what is done with one is done by its name', () => {
    const p = project('One');
    const id = p.addChild(PROJECT, { body: 'Words.' })!;
    p.adjust(id, {
      on: 'box',
      box: 'b1',
      drawn: true,
      from: at(0, 0),
      said: { carries: 'nothing' },
    });
    // What is said on one page of a box that the design has is of the box of that name.
    p.adjust(id, { on: 'box', box: 'head', from: at(0, 0), said: { ground: '#fff' } });
    const q = project('Other');
    const copies = [
      ...p.copy([id], PROJECT).map((one) => p.adjustmentsOf(one)),
      ...makePortable(q, portable(p, [id]), { under: PROJECT }).map((one) => q.adjustmentsOf(one)),
    ];
    const names = copies.map((all) => all.map((one) => one.box).sort());
    expect(names.map((all) => all.length)).toEqual([2, 2]);
    expect(names.every((all) => all.includes('head'))).toBe(true);
    expect(new Set(['b1', ...names.flat()]).size).toBe(4);
    expect(names.flat().filter((name) => /^b\w{8}$/.test(name!))).toHaveLength(2);
  });

  it('a box that was drawn for an element stands a little aside in each copy beside it, and as it did under one that is copied', () => {
    const p = project('One');
    const id = p.addChild(PROJECT, { body: 'Words.' })!;
    const said = { carries: { element: id }, inner: 10, top: 20, width: 90 };
    p.adjust(id, { on: 'box', box: 'b1', drawn: true, said });
    const places = (ids: string[]) =>
      ids.flatMap((one) =>
        p.adjustmentsOf(one).map(({ said }) => [said.inner, said.top, said.width]),
      );
    expect(places([...p.copy([id], PROJECT), ...p.copy([id], PROJECT)])).toEqual([
      [34, 44, 90],
      [58, 68, 90],
    ]);
    expect(places([id])).toEqual([[10, 20, 90]]);
    const over = p.addChild(PROJECT, { body: '' })!;
    p.move([id], over);
    const [copy] = p.copy([over], PROJECT);
    expect(places(p.tree().children.get(copy)!)).toEqual([[10, 20, 90]]);
  });

  it('a box that was drawn for an element stands in a copy as it says, where that is from no side, or no further aside than it is', () => {
    const p = project('One');
    const copied = (sides: Record<string, unknown>) => {
      const id = p.addChild(PROJECT, { body: 'Words.' })!;
      const said = { carries: { element: id }, width: 90, ...sides };
      p.adjust(id, { on: 'box', box: 'b1', drawn: true, said });
      const [copy] = p.copy([id], PROJECT);
      const { carries, ...rest } = p.adjustmentsOf(copy)[0].said;
      expect(carries).toEqual({ element: copy });
      return rest;
    };
    expect(copied({})).toEqual({ width: 90 });
    expect(copied({ inner: { by: 2 } })).toEqual({ inner: { by: 2 }, width: 90 });
    // So large that a little more is the same number.
    expect(copied({ inner: 1e300 })).toEqual({ inner: 1e300, width: 90 });
    // One side is enough to be moved by.
    expect(copied({ foot: 30 })).toEqual({ foot: 6, width: 90 });
  });

  it('of half of a tie names the copy of the other element where that was copied with it, and else the one it named', () => {
    const p = project('Top');
    const [a, b] = [p.addChild(PROJECT)!, p.addChild(PROJECT)!];
    for (const id of [a, b]) p.transact(() => writeBody(p.fragment(id, 'body')!, [para('Words')]));
    const half = (with_: string) => ({
      on: 'tie' as const,
      from: at(0, 0),
      to: at(0, 5),
      said: { tie: 't', with: with_ },
    });
    p.adjust(a, half(b));
    p.adjust(b, half(a));

    const q = project('Other');
    const [x, y] = makePortable(q, portable(p, [a, b]), { under: PROJECT });
    expect(q.adjustmentsOf(x)).toMatchObject([{ on: 'tie', from: at(0, 0), said: { with: y } }]);
    expect(q.adjustmentsOf(y)).toMatchObject([{ on: 'tie', from: at(0, 0), said: { with: x } }]);

    // Copied alone, it names the element it named, which ties nothing here.
    const [alone] = makePortable(q, portable(p, [a]), { under: PROJECT });
    expect(q.adjustmentsOf(alone)).toMatchObject([{ on: 'tie', said: { with: b } }]);
  });

  it('ties two copies by a tie of their own, wherever they are, since two halves and no more make one', () => {
    const p = project('Top');
    const [a, b] = [p.addChild(PROJECT)!, p.addChild(PROJECT)!];
    const inStep = (with_: string) => ({ on: 'tie' as const, said: { tie: 't', with: with_ } });
    p.adjust(a, inStep(b));
    p.adjust(b, inStep(a));
    const q = project('Other');
    const carried = portable(p, [a, b]);
    const tieIn = (of: Project, [x, y]: string[]) => {
      const [one, other] = [x, y].map((id) => of.adjustmentsOf(id)[0].said);
      expect([one.with, other.with]).toEqual([y, x]);
      expect(one.tie).toBe(other.tie);
      return one.tie;
    };
    const ties = [
      tieIn(p, [a, b]),
      tieIn(p, p.copy([a, b], PROJECT)),
      tieIn(q, makePortable(q, carried, { under: PROJECT })),
      tieIn(q, makePortable(q, carried, { under: PROJECT })),
      // One that is copied alone is tied to nothing, and leaves the two that are.
      p.adjustmentsOf(p.copy([a], PROJECT)[0])[0].said.tie,
    ];
    expect(ties[0]).toBe('t');
    expect(new Set(ties).size).toBe(5);
  });
});
