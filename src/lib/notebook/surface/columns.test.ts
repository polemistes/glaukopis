import { describe, expect, it } from 'vitest';
import { treeKeptNowhere, type SnippetTree } from '../tree/snippets.svelte';
import { STACK_HEAD } from '../model/stacks';
import {
  COLUMN_GAP,
  COLUMN_PAD,
  columnAt,
  droppedBefore,
  foldedOf,
  gapAt,
  layColumns,
  STEP,
  surfaceOrder,
} from './columns';

/** A stack of two snippets with a stack of one in it, the outer one at (100, 50). */
function nested() {
  const nb = treeKeptNowhere();
  const a = nb.addSnippet({ name: 'A', at: { x: 100, y: 50 } });
  const b = nb.addSnippet({ name: 'B' });
  const c = nb.addSnippet({ name: 'C' });
  const inner = nb.stack([c])!;
  const outer = nb.stack([a, b, inner])!;
  return { nb, a, b, c, inner, outer };
}

function lay(nb: SnippetTree, tops: string[], heights: Record<string, number> = {}) {
  return layColumns(
    tops.map((id) => nb.stacks.get(id)!),
    nb.stacks,
    (s) => s.at!,
    () => 300,
    (id) => heights[id],
  );
}

describe('the columns of stacks on a surface', () => {
  it('lay a stack under its head, its cards one under another as high as measured, and its stacks set in by a step', () => {
    const { nb, a, b, c, inner, outer } = nested();
    const laid = lay(nb, [outer], { [a]: 100, [b]: 50, [c]: 80 });
    expect(laid.columns.map((col) => col.id)).toEqual([outer, inner]);
    const cards = new Map(laid.cards.map((card) => [card.id, card]));
    const top = 50 + STACK_HEAD;
    expect(cards.get(a)!.at).toEqual({ x: 100 + COLUMN_PAD, y: top });
    expect(cards.get(b)!.at.y).toBe(top + 100 + COLUMN_GAP);
    expect(cards.get(a)!.width).toBe(300 - 2 * COLUMN_PAD);
    const innerColumn = laid.columns[1];
    expect(innerColumn.at).toEqual({ x: 100 + COLUMN_PAD + STEP, y: top + 150 + 2 * COLUMN_GAP });
    expect(innerColumn.depth).toBe(1);
    expect(cards.get(c)!.in).toBe(inner);
    expect(laid.columns[0].children.map((k) => k.kind)).toEqual(['snippet', 'snippet', 'stack']);
    // The outer column holds all of the inner one.
    const outerColumn = laid.columns[0];
    expect(outerColumn.at.y + outerColumn.height).toBeGreaterThan(
      innerColumn.at.y + innerColumn.height,
    );
  });

  it('lay a folded stack, or a long one, as its head alone', () => {
    const { nb, outer } = nested();
    nb.foldStack(outer, true);
    const laid = lay(nb, [outer]);
    expect(laid.columns).toHaveLength(1);
    expect(laid.columns[0].height).toBe(STACK_HEAD);
    expect(laid.cards).toEqual([]);
    expect(foldedOf({ folded: false, count: 25 })).toBe(true);
    expect(foldedOf({ folded: false, count: 24 })).toBe(false);
  });

  it('find the column deepest in under a point, and the place nearest it', () => {
    const { nb, a, b, inner, outer } = nested();
    const laid = lay(nb, [outer]);
    const innerColumn = laid.columns[1];
    const inside = { x: innerColumn.at.x + 20, y: innerColumn.at.y + 10 };
    expect(columnAt(laid.columns, inside)?.id).toBe(inner);
    expect(columnAt(laid.columns, inside, (id) => id === inner)?.id).toBe(outer);
    expect(columnAt(laid.columns, { x: 0, y: 0 })).toBeNull();
    const outerColumn = laid.columns[0];
    const cardB = laid.cards.find((card) => card.id === b)!;
    const gap = gapAt(outerColumn, cardB.at.y);
    expect(gap.index).toBe(1);
    // Snippets go before the next snippet; after the last of them, at the end of the snippets.
    expect(droppedBefore(outerColumn, 1, false)).toBe(b);
    expect(droppedBefore(outerColumn, 2, false)).toBeNull();
    expect(droppedBefore(outerColumn, 0, true)).toBe(inner);
    expect(droppedBefore(outerColumn, 3, true)).toBeNull();
    expect(a).toBeTruthy();
  });

  it('read a surface from the top down and from left to right, each stack followed by what it holds, then the edge', () => {
    const { nb, a, b, c, inner, outer } = nested();
    const far = nb.addSnippet({ name: 'Far', at: { x: 0, y: 900 } });
    const near = nb.addSnippet({ name: 'Near', at: { x: 600, y: 50 } });
    const placed = [nb.snippet(far)!, nb.snippet(near)!, nb.stacks.get(outer)!];
    expect(surfaceOrder(placed, ['edge'], nb.stacks)).toEqual([
      outer,
      a,
      b,
      inner,
      c,
      near,
      far,
      'edge',
    ]);
    nb.foldStack(outer, true);
    expect(surfaceOrder(placed, [], nb.stacks, true)).toEqual([outer, near, far]);
  });
});
