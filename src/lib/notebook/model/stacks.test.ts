import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { CARD_HEIGHT } from '$lib/surfaces/model/layout';
import { FIRST_BOX } from './boxes';
import { Notebook } from './notebook.svelte';
import { CARD_GAP } from './places';
import { LONG_STACK, STACK_HEAD, standingOf, type RawStack } from './stacks';

/** The step between cards laid one under another where nothing is measured. */
const STEP = CARD_HEIGHT + CARD_GAP;

function fresh(): Notebook {
  const nb = new Notebook();
  nb.load(null, []);
  return nb;
}

/** Snippets made one after another, named s0, s1, and so on. */
function snippetsIn(nb: Notebook, count: number, options: { box?: string } = {}): string[] {
  return Array.from({ length: count }, (_, i) =>
    nb.addSnippet({
      name: `s${i}`,
      made: `2026-11-24T10:00:${String(i).padStart(2, '0')}.000Z`,
      ...options,
    }),
  );
}

/** Two copies of one notebook that see each other's changes when they are passed. */
function two() {
  const a = fresh();
  const b = new Notebook();
  b.load(Y.encodeStateAsUpdate(a.doc), []);
  const sync = () => {
    Y.applyUpdate(b.doc, Y.encodeStateAsUpdate(a.doc, Y.encodeStateVector(b.doc)), 'remote');
    Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc, Y.encodeStateVector(a.doc)), 'remote');
  };
  return { a, b, sync };
}

const byId = (x: { id: string }, y: { id: string }) => (x.id < y.id ? -1 : 1);

/** All that the notebook reads of where things lie, to be compared before and after. */
function state(nb: Notebook) {
  return {
    snippets: [...nb.snippets.values()]
      .map((s) => ({ id: s.id, in: s.in, box: s.box, at: s.at }))
      .sort(byId),
    stacks: [...nb.stacks.values()].map((s) => ({ ...s })).sort(byId),
    links: nb.links.map((l) => l.id).sort(),
  };
}

/** What lies directly in a stack, snippets and then stacks. */
function lying(nb: Notebook, stack: string): string[] {
  const s = nb.stacks.get(stack)!;
  return [...s.snippets, ...s.stacks];
}

/** The box written on a snippet or a stack in the document itself, whatever the reading makes of it. */
function written(nb: Notebook, id: string): unknown {
  return (nb.ySnippets.get(id) ?? nb.yStacks.get(id))?.get('box');
}

function raw(partial: Partial<RawStack> & { id: string }): RawStack {
  return {
    name: '',
    made: '',
    box: null,
    at: null,
    width: null,
    folded: false,
    in: null,
    order: '',
    went: [],
    ...partial,
  };
}

describe('the reading of stacks', () => {
  it('has a stack list its snippets first, then its stacks, each in their order, and count what lies in it at every depth', () => {
    const nb = fresh();
    const [a, b, c, d, e] = snippetsIn(nb, 5);
    const inner = nb.stack([d, e])!;
    const outer = nb.stack([a, b, c])!;
    nb.putInStack([inner], outer);
    expect(nb.stacks.get(outer)).toMatchObject({
      snippets: [a, b, c],
      stacks: [inner],
      count: 5,
      in: null,
    });
    expect(nb.stacks.get(inner)).toMatchObject({
      snippets: [d, e],
      stacks: [],
      count: 2,
      in: outer,
    });
    expect(nb.snippet(d)!.in).toBe(inner);
    expect(nb.snippet(a)!.in).toBe(outer);
    // A snippet put in after the stack still stands before it.
    const f = nb.addSnippet({ name: 'f' });
    nb.putInStack([f], outer);
    expect(lying(nb, outer)).toEqual([a, b, c, f, inner]);
    expect(nb.stacks.get(outer)!.count).toBe(6);
  });

  it('puts what has one order in the order of their ids', () => {
    const nb = fresh();
    const [a, b, c] = snippetsIn(nb, 3);
    const stack = nb.stack([a, b, c])!;
    const order = nb.ySnippets.get(a)!.get('order');
    nb.transact(() => {
      nb.ySnippets.get(b)!.set('order', order);
      nb.ySnippets.get(c)!.set('order', order);
    });
    const tied = [a, b, c].sort();
    expect(nb.stacks.get(stack)!.snippets).toEqual(tied);
    // Two stacks of one order, in a stack, stand the same way.
    const [d, e] = snippetsIn(nb, 2);
    const s1 = nb.stack([d])!;
    const s2 = nb.stack([e])!;
    nb.putInStack([s1, s2], stack);
    nb.transact(() => {
      nb.yStacks.get(s2)!.set('order', nb.yStacks.get(s1)!.get('order'));
    });
    expect(nb.stacks.get(stack)!.stacks).toEqual([s1, s2].sort());
  });

  it('reads a snippet that is said to lie in a stack that is not there as loose, in its box, and keeps where it was put', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a] = snippetsIn(nb, 1, { box });
    nb.place([{ id: a, at: { x: 40, y: 60 } }]);
    nb.transact(() => nb.ySnippets.get(a)!.set('in', 'a stack that is gone'));
    expect(nb.snippet(a)).toMatchObject({ in: null, box, at: { x: 40, y: 60 } });
    expect(nb.stacks.size).toBe(0);
  });

  it('reads a stack that is said to lie in a stack that is not there as loose, and a stack in no stack as it is', () => {
    const nb = fresh();
    const [a, b] = snippetsIn(nb, 2);
    const s1 = nb.stack([a])!;
    const s2 = nb.stack([b])!;
    nb.transact(() => nb.yStacks.get(s2)!.set('in', 'nowhere'));
    expect(nb.stacks.get(s2)).toMatchObject({ in: null });
    expect(nb.stacks.get(s1)).toMatchObject({ in: null });
    expect(nb.stacks.get(s2)!.snippets).toEqual([b]);
  });

  it('breaks a ring of stacks, each in the next, at the stack of the smallest id, and every device reads it so', () => {
    const { a, b, sync } = two();
    const [x, y] = snippetsIn(a, 2);
    const s1 = a.stack([x])!;
    const s2 = a.stack([y])!;
    sync();
    // In two windows at once, each is put in the other.
    a.putInStack([s1], s2);
    b.putInStack([s2], s1);
    sync();
    const [smallest, other] = [s1, s2].sort();
    for (const nb of [a, b]) {
      expect(nb.stacks.get(smallest)).toMatchObject({ in: null, stacks: [other] });
      expect(nb.stacks.get(other)).toMatchObject({ in: smallest, stacks: [] });
      expect(nb.stacks.get(smallest)!.count).toBe(2);
    }
    expect(state(a)).toEqual(state(b));
  });

  it('breaks a ring of three, whichever stack the reading begins at, and lets what hangs on the ring hang on', () => {
    const nb = fresh();
    const [x, y, z, w] = snippetsIn(nb, 4);
    const [s1, s2, s3] = [nb.stack([x])!, nb.stack([y])!, nb.stack([z])!];
    const tail = nb.stack([w])!;
    nb.transact(() => {
      nb.yStacks.get(s1)!.set('in', s2);
      nb.yStacks.get(s2)!.set('in', s3);
      nb.yStacks.get(s3)!.set('in', s1);
      nb.yStacks.get(tail)!.set('in', s2);
    });
    const ring = [s1, s2, s3].sort();
    expect(nb.stacks.get(ring[0])!.in).toBeNull();
    expect(nb.stacks.get(ring[0])!.count).toBe(4);
    for (const id of ring.slice(1)) expect(nb.stacks.get(id)!.in).not.toBeNull();
    expect(nb.stacks.get(tail)!.in).toBe(s2);
    // The same by the pure rule, whatever order the stacks come in.
    const rawStacks = [
      raw({ id: 'b', in: 'c' }),
      raw({ id: 'c', in: 'a' }),
      raw({ id: 'a', in: 'b' }),
    ];
    for (const order of [
      rawStacks,
      [...rawStacks].reverse(),
      [rawStacks[1], rawStacks[0], rawStacks[2]],
    ]) {
      const standing = standingOf(new Map(order.map((s) => [s.id, s])), () => true);
      expect([...standing].map(([id, s]) => [id, s.in, s.top]).sort()).toEqual([
        ['a', null, 'a'],
        ['b', 'c', 'a'],
        ['c', 'a', 'a'],
      ]);
    }
    // A stack put in itself is a ring of one.
    const alone = standingOf(new Map([['x', raw({ id: 'x', in: 'x' })]]), () => true);
    expect(alone.get('x')).toEqual({ in: null, top: 'x', box: FIRST_BOX });
  });

  it('gives what lies in a stack the box of the stack at the top, however its own box was written', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b] = snippetsIn(nb, 2, { box });
    const inner = nb.stack([b])!;
    const outer = nb.stack([a])!;
    nb.putInStack([inner], outer);
    expect(nb.stacks.get(inner)!.box).toBe(box);
    // Written otherwise by a device that does not know of stacks, or at once in another window.
    nb.transact(() => {
      nb.ySnippets.get(b)!.set('box', 'a box that is gone');
      nb.ySnippets.get(a)!.delete('box');
      nb.yStacks.get(inner)!.delete('box');
    });
    expect(nb.snippet(a)!.box).toBe(box);
    expect(nb.snippet(b)!.box).toBe(box);
    expect(nb.stacks.get(inner)!.box).toBe(box);
    // The box of the stack at the top changes: all in it have the new one.
    const other = nb.addBox('Writing');
    nb.transact(() => nb.yStacks.get(outer)!.set('box', other));
    expect(nb.snippet(a)!.box).toBe(other);
    expect(nb.snippet(b)!.box).toBe(other);
    expect(nb.stacks.get(inner)!.box).toBe(other);
  });

  it('puts what lay in a stack that another window deleted, as this one put something into it, loose in its box', () => {
    const { a, b, sync } = two();
    const [x, y, z] = snippetsIn(a, 3);
    const stack = a.stack([x, y])!;
    sync();
    b.takeApart(stack);
    a.putInStack([z], stack);
    sync();
    expect(a.stacks.size).toBe(0);
    expect(b.stacks.size).toBe(0);
    for (const nb of [a, b])
      for (const id of [x, y, z])
        expect(nb.snippet(id)).toMatchObject({ in: null, box: FIRST_BOX });
    expect(state(a)).toEqual(state(b));
    // And the stack put in by one window as the other deletes the stack it lay in.
    const [p, q] = snippetsIn(a, 2);
    const outer = a.stack([p])!;
    const inner = a.stack([q])!;
    sync();
    b.deleteStacks([outer]);
    a.putInStack([inner], outer);
    sync();
    expect(a.stacks.get(inner)).toMatchObject({ in: null, snippets: [q] });
    expect(state(a)).toEqual(state(b));
  });

  it('reads the same from the whole document as it was read while it changed', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b, c, d, e] = snippetsIn(nb, 5);
    const inner = nb.stack([d, e])!;
    const outer = nb.stack([a, b])!;
    nb.putInStack([inner], outer);
    nb.moveToBox([outer], box);
    nb.foldStack(inner, true);
    nb.renameStack(outer, 'Book');
    nb.place([{ id: c, at: { x: 3, y: 4 } }]);
    const loaded = new Notebook();
    loaded.load(Y.encodeStateAsUpdate(nb.doc), []);
    expect(state(loaded)).toEqual(state(nb));
  });

  it('makes the record of a stack anew only for the stacks a change touches', () => {
    const nb = fresh();
    const [a, b, c, d] = snippetsIn(nb, 4);
    const s1 = nb.stack([a, b])!;
    const s2 = nb.stack([c])!;
    const record1 = nb.stacks.get(s1);
    const record2 = nb.stacks.get(s2);
    // The text and the name of a snippet in a stack, and a snippet that lies loose, change no stack.
    nb.setName(a, 'Changed');
    nb.addText(b, 'Words');
    nb.addText(d, 'Words');
    expect(nb.stacks.get(s1)).toBe(record1);
    expect(nb.stacks.get(s2)).toBe(record2);
    // A snippet put in one stack makes the record of that stack and no other.
    nb.putInStack([d], s2);
    expect(nb.stacks.get(s1)).toBe(record1);
    expect(nb.stacks.get(s2)).not.toBe(record2);
    expect(nb.stacks.get(s2)!.snippets).toEqual([c, d]);
  });
});

describe('making a stack', () => {
  it('is made of snippets and stacks in the order given, and gives its id; none where none is there', () => {
    const nb = fresh();
    const [a, b, c] = snippetsIn(nb, 3);
    expect(nb.stack([])).toBeNull();
    expect(nb.stack(['gone'])).toBeNull();
    const stack = nb.stack([c, 'gone', a, c])!;
    expect(nb.stacks.get(stack)).toMatchObject({
      snippets: [c, a],
      stacks: [],
      count: 2,
      name: '',
    });
    expect(nb.snippet(b)!.in).toBeNull();
    // Of a stack and a snippet: the stack goes in whole.
    const both = nb.stack([stack, b])!;
    expect(lying(nb, both)).toEqual([b, stack]);
  });

  it('lies where the first of them lay on the surface, and takes the places of the others from them', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b, c] = snippetsIn(nb, 3, { box });
    nb.place([
      { id: a, at: { x: 100, y: 200 } },
      { id: b, at: { x: 500, y: 20 } },
    ]);
    const stack = nb.stack([b, a, c])!;
    expect(nb.stacks.get(stack)).toMatchObject({ at: { x: 500, y: 20 }, box, in: null });
    for (const id of [a, b, c]) {
      expect(nb.snippet(id)).toMatchObject({ in: stack, at: null, box });
      expect(nb.ySnippets.get(id)!.has('at')).toBe(false);
    }
    expect(nb.stacks.get(stack)!.snippets).toEqual([b, a, c]);
  });

  it('lies not placed where the first lay not placed, in the box of the first', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a] = snippetsIn(nb, 1, { box });
    const [b] = snippetsIn(nb, 1);
    const stack = nb.stack([a, b])!;
    expect(nb.stacks.get(stack)).toMatchObject({ at: null, box });
    expect(nb.snippet(b)!.box).toBe(box);
    expect(written(nb, b)).toBe(box);
  });

  it('lies in the stack the first lay in, at its place there, and what was in other places is out of them', () => {
    const nb = fresh();
    const [a, b, c, d, e] = snippetsIn(nb, 5);
    const outer = nb.stack([a, b, c, d])!;
    const other = nb.stack([e])!;
    const stack = nb.stack([b, c, e])!;
    expect(nb.stacks.get(stack)).toMatchObject({ in: outer, snippets: [b, c, e] });
    expect(nb.stacks.get(outer)).toMatchObject({ snippets: [a, d], stacks: [stack], count: 5 });
    expect(nb.stacks.get(other)).toMatchObject({ snippets: [], count: 0 });
    // The place of the first is the place of the stack among those that lie there.
    const x = nb.stack([a, d])!;
    expect(nb.stacks.get(x)).toMatchObject({ in: outer });
    expect(nb.stacks.get(outer)!.stacks).toEqual(
      [x, stack].sort((p, q) => {
        const order = (id: string) => nb.yStacks.get(id)!.get('order') as string;
        return order(p) < order(q) ? -1 : 1;
      }),
    );
  });

  it('leaves out a snippet that lies in another of those given, which goes with it', () => {
    const nb = fresh();
    const [a, b, c] = snippetsIn(nb, 3);
    const inner = nb.stack([a, b])!;
    const outer = nb.stack([c, a, inner])!;
    expect(lying(nb, outer)).toEqual([c, inner]);
    expect(lying(nb, inner)).toEqual([a, b]);
  });

  it('puts the box of the first on stacks given from other boxes, at every depth', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b] = snippetsIn(nb, 2);
    const [c] = snippetsIn(nb, 1, { box });
    const inner = nb.stack([b])!;
    nb.moveToBox([inner], box);
    const stack = nb.stack([a, inner, c])!;
    expect(nb.stacks.get(stack)!.box).toBe(FIRST_BOX);
    for (const id of [a, b, c]) expect(nb.snippet(id)!.box).toBe(FIRST_BOX);
    expect(nb.stacks.get(inner)!.box).toBe(FIRST_BOX);
    expect(written(nb, b)).toBeUndefined();
    expect(written(nb, inner)).toBeUndefined();
  });
});

describe('putting into a stack', () => {
  it('puts snippets and stacks before the one given, or at the end, in the order given', () => {
    const nb = fresh();
    const [a, b, c, d, e, f] = snippetsIn(nb, 6);
    const stack = nb.stack([a, b, c])!;
    nb.putInStack([d, e], stack, b);
    expect(nb.stacks.get(stack)!.snippets).toEqual([a, d, e, b, c]);
    nb.putInStack([f], stack);
    expect(nb.stacks.get(stack)!.snippets).toEqual([a, d, e, b, c, f]);
    nb.putInStack([f], stack, a);
    expect(nb.stacks.get(stack)!.snippets).toEqual([f, a, d, e, b, c]);
    expect(nb.stacks.get(stack)!.count).toBe(6);
  });

  it('takes what lies in the stack already to its new place, and what is put before itself stays', () => {
    const nb = fresh();
    const [a, b, c, d] = snippetsIn(nb, 4);
    const stack = nb.stack([a, b, c, d])!;
    nb.putInStack([d, c], stack, a);
    expect(nb.stacks.get(stack)!.snippets).toEqual([d, c, a, b]);
    nb.putInStack([a, b], stack, a);
    expect(nb.stacks.get(stack)!.snippets).toEqual([d, c, a, b]);
    nb.putInStack([c], stack, 'something that is not in it');
    expect(nb.stacks.get(stack)!.snippets).toEqual([d, a, b, c]);
  });

  it('takes a snippet from where it lay, loose or in another stack, and has it lose its place on the ground and take the box', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b, c] = snippetsIn(nb, 3);
    const stack = nb.stack([a])!;
    nb.moveToBox([stack], box);
    const other = nb.stack([b])!;
    nb.place([{ id: c, at: { x: 5, y: 6 } }]);
    nb.putInStack([c, b], stack);
    expect(nb.stacks.get(stack)!.snippets).toEqual([a, c, b]);
    expect(nb.stacks.get(other)!.snippets).toEqual([]);
    for (const id of [a, b, c]) expect(nb.snippet(id)).toMatchObject({ in: stack, at: null, box });
    expect(written(nb, c)).toBe(box);
  });

  it('puts a stack in with all it holds, and the box on all of it', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b, c] = snippetsIn(nb, 3);
    const target = nb.stack([a])!;
    nb.moveToBox([target], box);
    const inner = nb.stack([b])!;
    const deeper = nb.stack([c])!;
    nb.putInStack([deeper], inner);
    nb.putInStack([inner], target);
    expect(nb.stacks.get(target)).toMatchObject({ snippets: [a], stacks: [inner], count: 3 });
    expect(nb.stacks.get(inner)).toMatchObject({ stacks: [deeper], in: target, box });
    expect(nb.snippet(c)).toMatchObject({ in: deeper, box });
    expect(written(nb, deeper)).toBe(box);
    expect(written(nb, c)).toBe(box);
  });

  it('never puts a stack into itself or into one under it, and puts in the rest', () => {
    const nb = fresh();
    const [a, b, c] = snippetsIn(nb, 3);
    const outer = nb.stack([a])!;
    const inner = nb.stack([b])!;
    nb.putInStack([inner], outer);
    const before = state(nb);
    nb.putInStack([outer], outer);
    nb.putInStack([outer], inner);
    expect(state(nb)).toEqual(before);
    nb.putInStack([outer, c], inner);
    expect(nb.stacks.get(inner)!.snippets).toEqual([b, c]);
    expect(nb.stacks.get(inner)!.stacks).toEqual([]);
    expect(nb.stacks.get(outer)!.in).toBeNull();
    nb.putInStack([c], 'a stack that is not there');
    expect(nb.snippet(c)!.in).toBe(inner);
  });

  it('puts where two had one order, by ordering all anew', () => {
    const nb = fresh();
    const [a, b, c, d] = snippetsIn(nb, 4);
    const stack = nb.stack([a, b, c])!;
    const order = nb.ySnippets.get(a)!.get('order');
    nb.transact(() => {
      nb.ySnippets.get(b)!.set('order', order);
      nb.ySnippets.get(c)!.set('order', order);
    });
    const tied = nb.stacks.get(stack)!.snippets;
    nb.putInStack([d], stack, tied[1]);
    expect(nb.stacks.get(stack)!.snippets).toEqual([tied[0], d, tied[1], tied[2]]);
  });
});

describe('taking out of a stack', () => {
  it('puts what is taken out loose in the box of its stack, one under another where it is put', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b, c, d] = snippetsIn(nb, 4);
    const stack = nb.stack([a, b, c, d])!;
    nb.moveToBox([stack], box);
    nb.takeOut([c, a], { x: 300, y: 50 });
    expect(nb.snippet(c)).toMatchObject({ in: null, box, at: { x: 300, y: 50 } });
    expect(nb.snippet(a)).toMatchObject({ in: null, box, at: { x: 300, y: 50 + STEP } });
    expect(nb.stacks.get(stack)).toMatchObject({ snippets: [b, d], count: 2 });
    expect(nb.ySnippets.get(a)!.has('in')).toBe(false);
    expect(nb.ySnippets.get(a)!.has('order')).toBe(false);
  });

  it('puts what is taken out not placed where no place is given', () => {
    const nb = fresh();
    const [a, b] = snippetsIn(nb, 2);
    const stack = nb.stack([a, b])!;
    nb.takeOut([a], null);
    expect(nb.snippet(a)).toMatchObject({ in: null, at: null, box: FIRST_BOX });
    expect(nb.stacks.get(stack)!.snippets).toEqual([b]);
  });

  it('takes a stack out of the stack it lies in with all it holds, and leaves what lies loose where it is when no place is given', () => {
    const nb = fresh();
    const [a, b, c] = snippetsIn(nb, 3);
    const inner = nb.stack([b])!;
    const outer = nb.stack([a, inner])!;
    nb.place([{ id: c, at: { x: 9, y: 9 } }]);
    nb.takeOut([c], null);
    expect(nb.snippet(c)!.at).toEqual({ x: 9, y: 9 });
    nb.takeOut([inner], { x: 0, y: 0 });
    expect(nb.stacks.get(inner)).toMatchObject({ in: null, at: { x: 0, y: 0 }, snippets: [b] });
    expect(nb.stacks.get(outer)).toMatchObject({ stacks: [], count: 1 });
    expect(nb.snippet(b)!.in).toBe(inner);
  });

  it('places what lies loose as well where a place is given', () => {
    const nb = fresh();
    const [a, b] = snippetsIn(nb, 2);
    const stack = nb.stack([a])!;
    nb.takeOut([b, a], { x: 10, y: 10 });
    expect(nb.snippet(b)!.at).toEqual({ x: 10, y: 10 });
    expect(nb.snippet(a)!.at).toEqual({ x: 10, y: 10 + STEP });
    expect(nb.stacks.get(stack)!.count).toBe(0);
  });

  it('reckons a stack open as high as what it holds and one folded or long as its head, where things are laid under one another', () => {
    const nb = fresh();
    const [a, b, c, d] = snippetsIn(nb, 4);
    const open = nb.stack([a, b])!;
    const folded = nb.stack([c])!;
    nb.foldStack(folded, true);
    nb.setHeight(d, 300);
    nb.takeOut([open, folded, d], { x: 0, y: 0 });
    const openHeight = STACK_HEAD + 2 * (CARD_GAP + CARD_HEIGHT);
    expect(nb.stacks.get(open)!.at).toEqual({ x: 0, y: 0 });
    expect(nb.stacks.get(folded)!.at).toEqual({ x: 0, y: openHeight + CARD_GAP });
    expect(nb.snippet(d)!.at).toEqual({ x: 0, y: openHeight + CARD_GAP + STACK_HEAD + CARD_GAP });
    // A stack of more than the long stack holds is a head.
    const many = snippetsIn(nb, LONG_STACK + 1);
    const long = nb.stack(many)!;
    const [z] = snippetsIn(nb, 1);
    nb.takeOut([long, z], { x: 0, y: 1000 });
    expect(nb.snippet(z)!.at).toEqual({ x: 0, y: 1000 + STACK_HEAD + CARD_GAP });
  });
});

describe('taking a stack apart', () => {
  it('has what lay in it lie where it lay on the surface, one under another in their order', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b, c] = snippetsIn(nb, 3, { box });
    nb.place([{ id: a, at: { x: 100, y: 50 } }]);
    const stack = nb.stack([a, b, c])!;
    nb.takeApart(stack);
    expect(nb.stacks.size).toBe(0);
    expect(nb.yStacks.has(stack)).toBe(false);
    expect(nb.snippet(a)).toMatchObject({ in: null, box, at: { x: 100, y: 50 } });
    expect(nb.snippet(b)).toMatchObject({ in: null, box, at: { x: 100, y: 50 + STEP } });
    expect(nb.snippet(c)).toMatchObject({ in: null, box, at: { x: 100, y: 50 + 2 * STEP } });
  });

  it('has what lay in a stack that was not placed lie not placed, the stacks in it too, each with all it holds', () => {
    const nb = fresh();
    const [a, b, c] = snippetsIn(nb, 3);
    const inner = nb.stack([c])!;
    const stack = nb.stack([a, b, inner])!;
    nb.takeApart(stack);
    expect(nb.snippet(a)).toMatchObject({ in: null, at: null });
    expect(nb.stacks.get(inner)).toMatchObject({ in: null, at: null, snippets: [c] });
    expect(nb.snippet(c)!.in).toBe(inner);
  });

  it('has what lay in a stack lie in the stack it lay in, at its place, in their order, a stack in a stack the same way down', () => {
    const nb = fresh();
    const [a, b, c, d, e, f] = snippetsIn(nb, 6);
    const s1 = nb.stack([a])!;
    const s2 = nb.stack([b, c])!;
    const s3 = nb.stack([e])!;
    const outer = nb.stack([f])!;
    nb.putInStack([s1, s2, s3], outer);
    const deep = nb.stack([d])!;
    nb.putInStack([deep], s2);
    nb.takeApart(s2);
    expect(nb.stacks.has(s2)).toBe(false);
    expect(nb.stacks.get(outer)!.stacks).toEqual([s1, deep, s3]);
    expect(nb.stacks.get(outer)!.snippets).toEqual([f, b, c]);
    expect(nb.stacks.get(outer)!.count).toBe(6);
    for (const id of [b, c]) expect(nb.snippet(id)).toMatchObject({ in: outer, at: null });
    expect(nb.stacks.get(deep)).toMatchObject({ in: outer, snippets: [d] });
    expect(nb.snippet(d)!.in).toBe(deep);
    // And a stack of stacks, taken apart where it lies in another: they stand where it stood.
    const mid = nb.stack([s1, s3])!;
    expect(nb.stacks.get(outer)!.stacks).toEqual([mid, deep]);
    nb.takeApart(mid);
    expect(nb.stacks.get(outer)!.stacks).toEqual([s1, s3, deep]);
    expect(nb.stacks.get(s3)).toMatchObject({ in: outer, snippets: [e] });
  });

  it('puts what lay in it in its place among those in its stack by order, where two of one order stand there', () => {
    const nb = fresh();
    const [a, b, c, d] = snippetsIn(nb, 4);
    const s1 = nb.stack([a])!;
    const s2 = nb.stack([b, c])!;
    const outer = nb.stack([d])!;
    nb.putInStack([s1, s2], outer);
    nb.transact(() => nb.yStacks.get(s2)!.set('order', nb.yStacks.get(s1)!.get('order')));
    nb.takeApart(s2);
    expect(nb.stacks.get(outer)!.snippets.slice().sort()).toEqual([b, c, d].sort());
    expect(nb.stacks.get(outer)!.stacks).toEqual([s1]);
    expect(nb.snippet(b)!.in).toBe(outer);
  });

  it('takes the links that ended at the stack with it, and keeps the others', () => {
    const nb = fresh();
    const [a, b, c] = snippetsIn(nb, 3);
    const stack = nb.stack([a])!;
    const toStack = nb.addLink(b, stack)!;
    const between = nb.addLink(a, b)!;
    nb.takeApart(stack);
    expect(nb.links.map((l) => l.id)).toEqual([between]);
    expect(nb.yLinks.has(toStack)).toBe(false);
    expect(nb.snippet(c)).toBeTruthy();
  });
});

describe('deleting stacks', () => {
  it('deletes them with all they hold at every depth, and the links that end at any of it', () => {
    const nb = fresh();
    const [a, b, c, d, e] = snippetsIn(nb, 5);
    const inner = nb.stack([c])!;
    const stack = nb.stack([a, b])!;
    nb.putInStack([inner], stack);
    const other = nb.stack([e])!;
    const ends = [
      nb.addLink(a, d)!, // from a snippet in the stack to one outside
      nb.addLink(inner, d)!, // from a stack in it
      nb.addLink(stack, e)!, // from the stack itself
      nb.addLink(c, b)!, // within it
    ];
    const kept = [nb.addLink(d, e)!, nb.addLink(d, other)!];
    nb.deleteStacks([stack]);
    expect([...nb.snippets.keys()].sort()).toEqual([d, e].sort());
    expect([...nb.stacks.keys()]).toEqual([other]);
    expect(nb.links.map((l) => l.id).sort()).toEqual(kept.sort());
    for (const id of ends) expect(nb.yLinks.has(id)).toBe(false);
    nb.undo();
    expect(nb.snippets.size).toBe(5);
    expect(nb.stacks.size).toBe(3);
    expect(nb.links.length).toBe(6);
    expect(nb.stacks.get(stack)).toMatchObject({ snippets: [a, b], stacks: [inner], count: 3 });
  });

  it('deletes snippets given with them in the same step, and leaves what is not there alone', () => {
    const nb = fresh();
    const [a, b, c] = snippetsIn(nb, 3);
    const stack = nb.stack([a])!;
    const link = nb.addLink(b, c)!;
    nb.deleteStacks(['gone']);
    expect(nb.snippets.size).toBe(3);
    nb.deleteStacks([stack, stack, b, 'gone']);
    expect([...nb.snippets.keys()]).toEqual([c]);
    expect(nb.stacks.size).toBe(0);
    expect(nb.links).toEqual([]);
    nb.undo();
    expect(nb.snippets.size).toBe(3);
    expect(nb.stacks.size).toBe(1);
    expect(nb.links.map((l) => l.id)).toEqual([link]);
  });

  it('is told of a snippet deleted from a stack by the stack', () => {
    const nb = fresh();
    const [a, b] = snippetsIn(nb, 2);
    const inner = nb.stack([b])!;
    const stack = nb.stack([a])!;
    nb.putInStack([inner], stack);
    nb.deleteSnippets([b]);
    expect(nb.stacks.get(inner)).toMatchObject({ snippets: [], count: 0 });
    expect(nb.stacks.get(stack)).toMatchObject({ count: 1 });
  });
});

describe('naming, folding and placing stacks', () => {
  it('names a stack as a box is named, spaces within made one, and gives it no name for nothing', () => {
    const nb = fresh();
    const [a] = snippetsIn(nb, 1);
    const stack = nb.stack([a])!;
    nb.renameStack(stack, '  The   Iliad ');
    expect(nb.stacks.get(stack)!.name).toBe('The Iliad');
    nb.renameStack(stack, '  ');
    expect(nb.stacks.get(stack)!.name).toBe('');
    expect(nb.yStacks.get(stack)!.has('name')).toBe(false);
    nb.renameStack('gone', 'Nothing');
    expect(nb.stacks.size).toBe(1);
  });

  it('folds and opens a head', () => {
    const nb = fresh();
    const [a] = snippetsIn(nb, 1);
    const stack = nb.stack([a])!;
    expect(nb.stacks.get(stack)!.folded).toBe(false);
    nb.foldStack(stack, true);
    expect(nb.stacks.get(stack)!.folded).toBe(true);
    nb.foldStack(stack, false);
    expect(nb.stacks.get(stack)!.folded).toBe(false);
    expect(nb.yStacks.get(stack)!.has('folded')).toBe(false);
  });

  it('places, unplaces and widens a stack as a card, and a stack placed lies on the ground out of the stack it lay in', () => {
    const nb = fresh();
    const [a, b] = snippetsIn(nb, 2);
    const inner = nb.stack([a])!;
    const stack = nb.stack([b])!;
    nb.place([{ id: stack, at: { x: 12.4, y: 30.6 } }]);
    expect(nb.stacks.get(stack)!.at).toEqual({ x: 12, y: 31 });
    nb.setWidth(stack, 400);
    expect(nb.stacks.get(stack)!.width).toBe(400);
    nb.setWidth(stack, null);
    expect(nb.stacks.get(stack)!.width).toBeNull();
    nb.unplace([stack]);
    expect(nb.stacks.get(stack)!.at).toBeNull();
    nb.putInStack([inner], stack);
    nb.place([{ id: inner, at: { x: 7, y: 8 } }]);
    expect(nb.stacks.get(inner)).toMatchObject({ in: null, at: { x: 7, y: 8 } });
    expect(nb.stacks.get(stack)!.stacks).toEqual([]);
    // A snippet put on the ground leaves its stack the same way.
    nb.place([{ id: b, at: { x: 1, y: 2 } }]);
    expect(nb.snippet(b)).toMatchObject({ in: null, at: { x: 1, y: 2 } });
    expect(nb.stacks.get(stack)!.snippets).toEqual([]);
  });

  it('has a stack lie on the ground only where it lies in none', () => {
    const nb = fresh();
    const [a, b] = snippetsIn(nb, 2);
    const inner = nb.stack([a])!;
    const outer = nb.stack([b])!;
    nb.place([{ id: inner, at: { x: 7, y: 8 } }]);
    nb.putInStack([inner], outer);
    // A place written at once in another window does not show the stack on the ground.
    nb.transact(() => nb.yStacks.get(inner)!.set('at', { x: 1, y: 1 }));
    expect(nb.stacks.get(inner)!.at).toBeNull();
    expect(nb.stacksIn(FIRST_BOX).map((s) => s.id)).toEqual([outer]);
  });
});

describe('moving to a box', () => {
  it('moves a stack to a box with all it holds, at every depth, written on each, not placed there', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b, c, d] = snippetsIn(nb, 4);
    const inner = nb.stack([c])!;
    const deeper = nb.stack([d])!;
    const stack = nb.stack([a, b])!;
    nb.putInStack([inner], stack);
    nb.putInStack([deeper], inner);
    nb.place([{ id: stack, at: { x: 5, y: 5 } }]);
    nb.moveToBox([stack], box);
    expect(nb.stacks.get(stack)).toMatchObject({ box, at: null });
    for (const id of [stack, inner, deeper, a, b, c, d]) expect(written(nb, id)).toBe(box);
    for (const id of [a, b, c, d]) expect(nb.snippet(id)!.box).toBe(box);
    expect(nb.stacksIn(box).map((s) => s.id)).toEqual([stack]);
    expect(nb.stacksIn(FIRST_BOX)).toEqual([]);
    nb.moveToBox([stack], FIRST_BOX);
    for (const id of [stack, inner, deeper, a, b, c, d]) expect(written(nb, id)).toBeUndefined();
    expect(nb.snippet(d)!.box).toBe(FIRST_BOX);
  });

  it('takes what is moved out of the stack it lay in, and moves what is in a stack that is moved with the stack', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b, c] = snippetsIn(nb, 3);
    const stack = nb.stack([a, b])!;
    nb.moveToBox([b], box);
    expect(nb.snippet(b)).toMatchObject({ in: null, box, at: null });
    expect(nb.stacks.get(stack)!.snippets).toEqual([a]);
    // One in a stack, moved to the box it is in, is out of the stack and loose there.
    nb.moveToBox([a], FIRST_BOX);
    expect(nb.snippet(a)).toMatchObject({ in: null, box: FIRST_BOX });
    // A snippet and the stack it lies in, moved together: the stack carries it.
    const again = nb.stack([a, c])!;
    nb.moveToBox([c, again, a], box);
    expect(nb.stacks.get(again)).toMatchObject({ box, snippets: [a, c] });
    expect(nb.snippet(c)).toMatchObject({ in: again, box });
  });

  it('moves nothing to a box that is not there, and what is in the box already and loose stays as it is', () => {
    const nb = fresh();
    const [a] = snippetsIn(nb, 1);
    nb.place([{ id: a, at: { x: 1, y: 1 } }]);
    nb.moveToBox([a], 'nowhere');
    nb.moveToBox([a], FIRST_BOX);
    expect(nb.snippet(a)!.at).toEqual({ x: 1, y: 1 });
  });

  it('sends the stacks of a deleted box to the first, with what lies in them, and not placed', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b, c] = snippetsIn(nb, 3, { box });
    const inner = nb.stack([c])!;
    const stack = nb.stack([a, b])!;
    nb.putInStack([inner], stack);
    nb.place([{ id: stack, at: { x: 5, y: 5 } }]);
    const [loose] = snippetsIn(nb, 1, { box });
    nb.place([{ id: loose, at: { x: 50, y: 50 } }]);
    nb.checkpoint();
    nb.deleteBox(box);
    expect(nb.stacks.get(stack)).toMatchObject({ box: FIRST_BOX, at: null });
    expect(nb.stacks.get(inner)).toMatchObject({ box: FIRST_BOX, in: stack });
    for (const id of [a, b, c, loose]) expect(nb.snippet(id)!.box).toBe(FIRST_BOX);
    for (const id of [stack, inner, a, b, c, loose]) expect(written(nb, id)).toBeUndefined();
    expect(nb.snippet(loose)!.at).toBeNull();
    expect(nb.stacksIn(FIRST_BOX).map((s) => s.id)).toEqual([stack]);
    nb.undo();
    expect(nb.stacks.get(stack)).toMatchObject({ box });
    expect(nb.stacks.get(stack)!.at).toEqual({ x: 5, y: 5 });
    expect(nb.snippet(c)!.box).toBe(box);
  });
});

describe('links that end at stacks', () => {
  it('reads a link between snippets and stacks, one for a pair, none to itself or to what is not there', () => {
    const nb = fresh();
    const [a, b] = snippetsIn(nb, 2);
    const s1 = nb.stack([a])!;
    const s2 = nb.stack([b])!;
    const link = nb.addLink(s1, s2)!;
    expect(link).toBeTruthy();
    expect(nb.addLink(s2, s1)).toBe(link);
    expect(nb.addLink(s1, s1)).toBeNull();
    expect(nb.addLink(s1, 'gone')).toBeNull();
    const other = nb.addLink(a, s2)!;
    expect(
      nb
        .linksAt(s2)
        .map((l) => l.id)
        .sort(),
    ).toEqual([link, other].sort());
    expect(nb.linksAt(a).map((l) => l.id)).toEqual([other]);
    nb.setLinkLabel(link, 'answers');
    expect(nb.links.find((l) => l.id === link)).toMatchObject({
      from: s1,
      to: s2,
      label: 'answers',
    });
  });

  it('comes and goes with the stack, as a link to a snippet does', () => {
    const { a, b, sync } = two();
    const [x, y] = snippetsIn(a, 2);
    const stack = a.stack([x])!;
    const link = a.addLink(stack, y)!;
    sync();
    expect(b.links.map((l) => l.id)).toEqual([link]);
    b.deleteStacks([stack]);
    sync();
    expect(a.links).toEqual([]);
    // Deleted at once with a link made in another window: the link is not read, whichever came last.
    const [z] = snippetsIn(a, 1);
    const other = a.stack([z])!;
    sync();
    a.deleteStacks([other]);
    const late = b.addLink(other, y)!;
    sync();
    expect(late).toBeTruthy();
    expect(a.links).toEqual([]);
    expect(b.links).toEqual([]);
  });
});

describe('the changes as steps of undo', () => {
  it('makes each change one step of undo and redo, with nothing between them', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b, c, d, e, f] = snippetsIn(nb, 6);
    nb.place([{ id: f, at: { x: 40, y: 40 } }]);
    const steps: [string, () => unknown][] = [
      ['stack', () => nb.stack([a, b, c])],
      ['stack again', () => nb.stack([d, e])],
      ['put', () => nb.putInStack([f], [...nb.stacks.keys()][0], null)],
      [
        'put a stack',
        () => nb.putInStack([[...nb.stacks.keys()][1]], [...nb.stacks.keys()][0], null),
      ],
      ['rename', () => nb.renameStack([...nb.stacks.keys()][0], 'Book')],
      ['fold', () => nb.foldStack([...nb.stacks.keys()][0], true)],
      ['take out', () => nb.takeOut([a], { x: 10, y: 10 })],
      ['move to a box', () => nb.moveToBox([[...nb.stacks.keys()][0]], box)],
      ['take apart', () => nb.takeApart([...nb.stacks.keys()][1])],
      ['delete', () => nb.deleteStacks([[...nb.stacks.keys()][0]])],
    ];
    const states = [state(nb)];
    for (const [name, change] of steps) {
      change();
      const now = state(nb);
      expect(now, name).not.toEqual(states[states.length - 1]);
      states.push(now);
    }
    for (let i = steps.length - 1; i >= 0; i--) {
      nb.undo();
      expect(state(nb), steps[i][0]).toEqual(states[i]);
    }
    for (let i = 0; i < steps.length; i++) {
      nb.redo();
      expect(state(nb), steps[i][0]).toEqual(states[i + 1]);
    }
  });
});

describe('a long stack', () => {
  it('is made, read and taken apart without reading the snippets outside it', () => {
    const nb = fresh();
    const many = Array.from({ length: 1500 }, (_, i) =>
      nb.addSnippet({
        name: `page ${i}`,
        made: new Date(Date.UTC(2026, 10, 24, 10, 0, 0, i)).toISOString(),
      }),
    );
    const stack = nb.stack(many)!;
    expect(nb.stacks.get(stack)).toMatchObject({ count: 1500, snippets: many });
    nb.putInStack([many[1499]], stack, many[0]);
    expect(nb.stacks.get(stack)!.snippets[0]).toBe(many[1499]);
    nb.takeApart(stack);
    expect(nb.stacks.size).toBe(0);
    expect(nb.snippet(many[10])!.in).toBeNull();
  });
});
