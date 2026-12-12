import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { makePortable, portable, portableWhole } from './portable';
import { Project } from './project.svelte';
import { writeBody } from './blocks';
import type { Block } from './text';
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

  it('goes with its element to another document, at the same words, under the ids there', () => {
    const p = project('Top');
    const id = p.addChild(PROJECT)!;
    p.transact(() => writeBody(p.fragment(id, 'body')!, [para('One'), para('Two')]));
    p.sayDesign(id, { [`uses/#${id}`]: { page: 'opening' }, 'styles/text/size': 9 });
    p.adjust(id, { on: 'line', from: at(1, 1), said: { spaces: 1 } });

    const q = project('Other');
    const [made] = makePortable(q, portable(p, [id]), { under: PROJECT });
    expect(q.designSaid(made)).toEqual({
      [`uses/#${made}`]: { page: 'opening' },
      'styles/text/size': 9,
    });
    expect(q.adjustmentsOf(made)).toMatchObject([
      { on: 'line', from: at(1, 1), said: { spaces: 1 } },
    ]);

    // And of a whole document, which becomes an element.
    p.sayDesign(PROJECT, { 'styles/text/size': 12 });
    const [whole] = makePortable(q, portableWhole(p), { under: PROJECT });
    expect(q.designSaid(whole)).toEqual({ 'styles/text/size': 12 });
  });
});
