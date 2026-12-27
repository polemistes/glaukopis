import { describe, expect, it } from 'vitest';
import { kindColour } from '$lib/project/model/kinds';
import { arrowheadsOf, associationCurve, type Box } from './layout';
import { associationDrawn, associationsOf } from './lines';
import type { Layout } from './layout';
import { buildTree } from '$lib/project/model/tree';

const a: Box = { id: 'a', x: 0, y: 0, w: 120, h: 40 };
const b: Box = { id: 'b', x: 300, y: 160, w: 90, h: 30 };

describe('one association, drawn from two boxes and a record', () => {
  it('is the curve between the boxes, its middle, its words, its heads and its colour', () => {
    const link = {
      id: 'l',
      from: 'a',
      to: 'b',
      label: 'kills',
      arrow: 'to' as const,
      colour: 'teal',
    };
    const c = associationCurve(a, b);
    expect(associationDrawn(link, a, b)).toEqual({
      id: 'l',
      path: c.path,
      middle: c.middle,
      label: 'kills',
      heads: arrowheadsOf(c, 'to'),
      colour: kindColour('teal').ink,
      faint: false,
    });
  });

  it('has no heads without an arrow, and the gold of an association without a colour', () => {
    const drawn = associationDrawn({ id: 'l', from: 'a', to: 'b', label: '' }, a, b);
    expect(drawn.heads).toEqual([]);
    expect(drawn.colour).toBeNull();
    expect(drawn.path.startsWith('M ')).toBe(true);
  });

  it('is faint where a box is shown in place of an end', () => {
    const folded = { id: 'l', from: 'a', to: 'hidden', label: '' };
    expect(associationDrawn(folded, a, b).faint).toBe(true);
  });

  it('needs of a box only its id, centre and size', () => {
    const plain = { id: 'n1', x: 10, y: 10, w: 200, h: 80 };
    const other = { id: 'n2', x: 400, y: -50, w: 200, h: 80 };
    const drawn = associationDrawn({ id: 'l', from: 'n1', to: 'n2', label: 'x' }, plain, other);
    expect(drawn.path).toBe(associationCurve(plain, other).path);
  });
});

describe('an association between elements that stand close', () => {
  /** Three boxes one over the other, ten apart, on a side of the map, the middle one wider; and one beside the first. */
  const map = (side: 'left' | 'right') => {
    const x = side === 'left' ? -300 : 300;
    const boxes: [string, number, number, number][] = [
      ['a', x, 0, 100],
      ['b', x, 40, 160],
      ['c', x, 80, 100],
      ['d', x + 115, 0, 100],
    ];
    const placed = new Map(
      boxes.map(([id, x, y, w]) => [
        id,
        { id, x, y, w, h: 30, side, depth: 1, level: 1, parent: 'r', hidden: 0, pinned: false },
      ]),
    );
    const lay = { placed, order: [...placed.keys()] } as unknown as Layout;
    const tree = buildTree(
      boxes.map(([id]) => ({ id, parent: 'r', order: id })),
      'r',
    );
    return (from: string, to: string) =>
      associationsOf([{ id: 'l', from, to, label: 'and', arrow: 'both' }], lay, tree)[0];
  };
  const numbers = (path: string) => [...path.matchAll(/-?[\d.]+/g)].map(Number);

  it('goes round them at their outer side, past what stands between them, and its words stand outside it', () => {
    const right = map('right')('a', 'c');
    // From the right side of the one to the right side of the other, and out past the wide one between them.
    const [x, y, , , , , toX, toY] = numbers(right.path);
    expect([x, toX]).toEqual([353, 353]);
    expect(Math.abs(y - 0) < 15 && Math.abs(toY - 80) < 15).toBe(true);
    expect([right.middle, right.beside]).toEqual([{ x: 402, y: 40 }, 'right']);
    expect(right.heads).toHaveLength(2);
    // Where one is much wider than the other, and the curve would run behind it, too.
    const wide = { id: 'w', x: 360, y: 40, w: 220, h: 30 };
    const top = { id: 't', x: 300, y: 0, w: 100, h: 30 };
    expect(associationCurve(top, wide).middle).toEqual({ x: 492, y: 20 });
    // At the left of the map it is the same the other way.
    const left = map('left')('a', 'b');
    expect([left.middle, left.beside]).toEqual([{ x: -402, y: 20 }, 'left']);
  });

  it('is as any other where it is seen: between two beside one another, and with room between them', () => {
    const drawn = map('right');
    expect(drawn('a', 'd').beside).toBeUndefined();
    const [near, far] = [
      { id: 'n', x: 0, y: 0, w: 100, h: 30 },
      { id: 'o', x: 0, y: 90, w: 100, h: 30 },
    ];
    expect(associationCurve(near, far)).toMatchObject({ path: expect.stringContaining('Q') });
  });
});
