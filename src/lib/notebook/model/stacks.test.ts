import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { FIRST_BOX } from './boxes';
import { Notebook } from './notebook.svelte';
import { standingOf, type RawStack } from './stacks';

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

/** Says of snippets and stacks that they lie in a stack, at its end in the order given. */
function putInto(nb: Notebook, ids: string[], stack: string) {
  nb.transact(() =>
    ids.forEach((id, i) => {
      const thing = nb.ySnippets.get(id) ?? nb.yStacks.get(id)!;
      thing.set('in', stack);
      thing.set('order', `z${i}`);
    }),
  );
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
    putInto(nb, [inner], outer);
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
    putInto(nb, [f], outer);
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
    putInto(nb, [s1, s2], stack);
    nb.transact(() => {
      nb.yStacks.get(s2)!.set('order', nb.yStacks.get(s1)!.get('order'));
    });
    expect(nb.stacks.get(stack)!.stacks).toEqual([s1, s2].sort());
  });

  it('reads a snippet that is said to lie in a stack that is not there as loose, in its box, and keeps where it was put', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a] = snippetsIn(nb, 1, { box });
    nb.transact(() => {
      nb.ySnippets.get(a)!.set('at', { x: 40, y: 60 });
      nb.ySnippets.get(a)!.set('in', 'a stack that is gone');
    });
    expect(nb.snippet(a)).toMatchObject({ in: null, box, at: { x: 40, y: 60 } });
    expect(nb.stacks.size).toBe(0);
  });

  it('breaks a ring of stacks, each in the next, at the stack of the smallest id, and every device reads it so', () => {
    const { a, b, sync } = two();
    const [x, y] = snippetsIn(a, 2);
    const s1 = a.stack([x])!;
    const s2 = a.stack([y])!;
    sync();
    // In two windows at once, each is put in the other.
    putInto(a, [s1], s2);
    putInto(b, [s2], s1);
    sync();
    const [smallest, other] = [s1, s2].sort();
    for (const nb of [a, b]) {
      expect(nb.stacks.get(smallest)).toMatchObject({ in: null, stacks: [other] });
      expect(nb.stacks.get(other)).toMatchObject({ in: smallest, stacks: [] });
      expect(nb.stacks.get(smallest)!.count).toBe(2);
    }
    expect(state(a)).toEqual(state(b));
  });

  it('gives what lies in a stack the box of the stack at the top, however its own box was written', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b] = snippetsIn(nb, 2, { box });
    const inner = nb.stack([b])!;
    const outer = nb.stack([a])!;
    putInto(nb, [inner], outer);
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

  it('reads the same from the whole document as it was read while it changed', () => {
    const nb = fresh();
    const box = nb.addBox('Reading');
    const [a, b, c, d, e] = snippetsIn(nb, 5);
    const inner = nb.stack([d, e])!;
    const outer = nb.stack([a, b])!;
    putInto(nb, [inner], outer);
    nb.transact(() => {
      nb.yStacks.get(outer)!.set('box', box);
      nb.yStacks.get(inner)!.set('folded', true);
      nb.ySnippets.get(c)!.set('at', { x: 3, y: 4 });
    });
    nb.renameStack(outer, 'Book');
    const loaded = new Notebook();
    loaded.load(Y.encodeStateAsUpdate(nb.doc), []);
    expect(state(loaded)).toEqual(state(nb));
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
});
