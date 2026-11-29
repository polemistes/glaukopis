import { describe, expect, it } from 'vitest';
import {
  APART,
  CARD,
  columnAt,
  countUnder,
  gapAt,
  HEAD,
  laySurface,
  LONG,
  PAD,
  readOrder,
  rowPlaceAt,
  STEP,
  USUAL_HEIGHT,
  type SurfaceSource,
} from './layout';

/** A tree by what stands under each: a chapter of three sections, the second with two parts. */
const TREE: Record<string, string[]> = {
  book: ['one', 'two', 'note'],
  one: ['s1', 's2', 's3'],
  s2: ['p1', 'p2'],
  two: [],
  note: [],
};

function source(more: Partial<SurfaceSource> = {}): SurfaceSource {
  return {
    top: TREE.book,
    under: (id) => TREE[id] ?? [],
    placed: () => null,
    heightOf: () => undefined,
    ...more,
  };
}

describe('the surface of an element', () => {
  it('lays what has not been placed in a row in the order of the tree: columns for what holds, cards for what does not', () => {
    const laid = laySurface(source());
    expect(laid.tops.map((t) => [t.id, t.at.x, t.at.y, t.placed])).toEqual([
      ['one', 0, 0, false],
      ['two', CARD + 2 * PAD + APART, 0, false],
      ['note', CARD + 2 * PAD + APART + CARD + APART, 0, false],
    ]);
    expect(laid.columns.map((c) => c.id)).toEqual(['one', 's2']);
    expect(laid.cards.map((c) => [c.id, c.in])).toEqual([
      ['s1', 'one'],
      ['p1', 's2'],
      ['p2', 's2'],
      ['s3', 'one'],
      ['two', null],
      ['note', null],
    ]);
  });

  it('sets a column within a column in by a step, under the card before it', () => {
    const laid = laySurface(source());
    const one = laid.columns.find((c) => c.id === 'one')!;
    const s2 = laid.columns.find((c) => c.id === 's2')!;
    expect(s2.at.x).toBe(one.at.x + PAD + STEP);
    expect(s2.at.y).toBe(HEAD + USUAL_HEIGHT + 10);
    expect(s2.depth).toBe(1);
    expect(one.count).toBe(5);
  });

  it('takes the heights of the cards as measured', () => {
    const laid = laySurface(source({ heightOf: (id) => (id === 's1' ? 40 : undefined) }));
    const s2 = laid.columns.find((c) => c.id === 's2')!;
    expect(s2.at.y).toBe(HEAD + 40 + 10);
  });

  it('lays what was placed where it was placed, and the row under it', () => {
    const laid = laySurface(source({ placed: (id) => (id === 'two' ? { x: 500, y: 300 } : null) }));
    const two = laid.tops.find((t) => t.id === 'two')!;
    expect([two.at, two.placed]).toEqual([{ x: 500, y: 300 }, true]);
    const row = laid.tops.filter((t) => !t.placed);
    expect(row.map((t) => t.id)).toEqual(['one', 'note']);
    expect(row[0].at).toEqual({ x: 500, y: 300 + USUAL_HEIGHT + APART * 2 });
  });

  it('draws a long column as its head alone, and one the writer folded', () => {
    const many = Array.from({ length: LONG + 1 }, (_, i) => `c${i}`);
    const laid = laySurface(
      source({
        top: ['long', 'one'],
        under: (id) => (id === 'long' ? many : (TREE[id] ?? [])),
        folded: (id) => id === 'one',
      }),
    );
    const long = laid.columns.find((c) => c.id === 'long')!;
    expect([long.folded, long.height, long.count]).toEqual([true, HEAD, LONG + 1]);
    expect(laid.columns.find((c) => c.id === 'one')!.folded).toBe(true);
    expect(laid.cards).toEqual([]);
  });

  it('finds the column under a point, the deepest, and the place in it nearest', () => {
    const laid = laySurface(source());
    const s2 = laid.columns.find((c) => c.id === 's2')!;
    expect(columnAt(laid.columns, { x: s2.at.x + 5, y: s2.at.y + 5 })?.id).toBe('s2');
    expect(
      columnAt(laid.columns, { x: s2.at.x + 5, y: s2.at.y + 5 }, (id) => id === 's2')?.id,
    ).toBe('one');
    expect(columnAt(laid.columns, { x: -50, y: 0 })).toBeNull();
    const one = laid.columns.find((c) => c.id === 'one')!;
    expect(gapAt(one, one.at.y + HEAD).index).toBe(0);
    expect(gapAt(one, one.at.y + one.height + 50).index).toBe(3);
  });

  it('finds the place in the row nearest a point', () => {
    const laid = laySurface(source());
    expect(rowPlaceAt(laid.tops, { x: -10, y: 0 }).index).toBe(0);
    expect(rowPlaceAt(laid.tops, { x: CARD + 2 * PAD + APART + 10, y: 0 }).index).toBe(1);
    expect(rowPlaceAt(laid.tops, { x: 5000, y: 0 }).index).toBe(3);
  });

  it('wraps the row in lines of no more than eight', () => {
    const top = Array.from({ length: 10 }, (_, i) => `c${i}`);
    const laid = laySurface({
      top,
      under: () => [],
      placed: () => null,
      heightOf: () => 100,
    });
    const ys = laid.tops.map((t) => t.at.y);
    expect(new Set(ys.slice(0, 8)).size).toBe(1);
    expect(ys[8]).toBe(ys[0] + 100 + APART);
    expect(laid.tops[8].at.x).toBe(laid.tops[0].at.x);
    // The place nearest a point in the second line is counted among the whole row.
    expect(rowPlaceAt(laid.tops, { x: -10, y: ys[8] + 10 }).index).toBe(8);
  });

  it('reads what was placed from the top down and from the left, then the row, each with what it holds', () => {
    const at: Record<string, { x: number; y: number }> = {
      b: { x: 400, y: 10 },
      a: { x: 0, y: 0 },
      c: { x: 0, y: 300 },
    };
    const tree: Record<string, string[]> = { top: ['c', 'b', 'a', 'd'], a: ['a1'] };
    const laid = laySurface({
      top: tree.top,
      under: (id) => tree[id] ?? [],
      placed: (id) => at[id] ?? null,
      heightOf: () => 100,
    });
    expect(readOrder(laid, (id) => tree[id] ?? [])).toEqual(['a', 'a1', 'b', 'c', 'd']);
  });

  it('counts what stands under an element at every depth', () => {
    expect(countUnder((id) => TREE[id] ?? [], 'book')).toBe(8);
  });
});
