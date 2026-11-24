/**
 * Stacks on the surface of a box (`docs/plans/snippets-and-stacks.md`, stage
 * 2): each a column under its head, its snippets as cards one under another
 * at its width, then the stacks in it, set in by a step. Where every part
 * of a column lies is worked out here, from where the stack lies and how
 * high its cards were measured, so that the page draws each part where it
 * is told and measures the cards together after drawing them
 * (`project/diagram/measuring.ts`), never a column as it grows. A stack that
 * is folded, or holds more than `LONG_STACK` snippets at every depth, is its
 * head alone: nothing in it is laid out, however many it holds.
 *
 * Also here: the order things on a surface are read in, stacks with what
 * they hold, and the place in a column something dropped on it goes to.
 */

import { MIN_CARD_WIDTH } from '../model/places';
import { LONG_STACK, STACK_HEAD } from '../model/stacks';
import type { Point, SnippetRecord, StackRecord } from '../model/types';
import { readingOrder } from '../page.svelte';
import { USUAL_HEIGHT, type CardBox } from './geometry';

/** The room round what a column holds, inside its frame. */
export const COLUMN_PAD = 8;
/** The room between two cards of a column. */
export const COLUMN_GAP = 10;
/** How far a stack in a stack is set in. */
export const STEP = 16;
/** The narrowest a column is drawn, however deep it lies. */
const NARROWEST = MIN_CARD_WIDTH - 2 * COLUMN_PAD;

/** Whether a stack is drawn as its head alone. */
export function foldedOf(stack: Pick<StackRecord, 'folded' | 'count'>): boolean {
  return stack.folded || stack.count > LONG_STACK;
}

/** A place between two of what lies directly in a column, where something dropped goes. */
export interface Gap {
  /** Where the line is drawn, in pixels of the surface. */
  y: number;
  /** How many of those in the column stand before it. */
  index: number;
}

/** A stack's column as laid out: its frame, with its head at the top. */
export interface LaidColumn {
  id: string;
  at: Point;
  width: number;
  height: number;
  /** How deep it lies: 0 for a stack loose on the ground. */
  depth: number;
  folded: boolean;
  /** What lies directly in it, in the order drawn: its snippets, then its stacks. */
  children: { id: string; kind: 'snippet' | 'stack' }[];
  gaps: Gap[];
}

/** A card of a snippet in a column, as laid out. */
export interface LaidCard {
  id: string;
  at: Point;
  width: number;
  /** The stack whose column it stands in. */
  in: string;
}

export interface Laid {
  columns: LaidColumn[];
  cards: LaidCard[];
}

/**
 * Lays out the columns of the stacks given, each from where it lies and as
 * wide as it is (`at`, `widthOf`), with the heights of the cards as
 * measured (`heightOf`, none before they are). The columns of stacks in
 * stacks come after the one they lie in.
 */
export function layColumns(
  tops: readonly StackRecord[],
  stacks: ReadonlyMap<string, StackRecord>,
  at: (stack: StackRecord) => Point,
  widthOf: (stack: StackRecord) => number,
  heightOf: (id: string) => number | undefined,
): Laid {
  const columns: LaidColumn[] = [];
  const cards: LaidCard[] = [];
  const height = (id: string) => {
    const h = heightOf(id);
    return h && h > 0 ? h : USUAL_HEIGHT;
  };
  const lay = (stack: StackRecord, x: number, y: number, width: number, depth: number): number => {
    const folded = foldedOf(stack);
    const column: LaidColumn = {
      id: stack.id,
      at: { x, y },
      width,
      height: STACK_HEAD,
      depth,
      folded,
      children: [],
      gaps: [],
    };
    columns.push(column);
    if (folded) return STACK_HEAD;
    const inner = Math.max(NARROWEST, width - 2 * COLUMN_PAD);
    let cy = y + STACK_HEAD;
    for (const id of stack.snippets) {
      column.gaps.push({ y: cy - COLUMN_GAP / 2, index: column.children.length });
      column.children.push({ id, kind: 'snippet' });
      cards.push({ id, at: { x: x + COLUMN_PAD, y: cy }, width: inner, in: stack.id });
      cy += height(id) + COLUMN_GAP;
    }
    for (const id of stack.stacks) {
      const kid = stacks.get(id);
      if (!kid) continue;
      column.gaps.push({ y: cy - COLUMN_GAP / 2, index: column.children.length });
      column.children.push({ id, kind: 'stack' });
      const h = lay(kid, x + COLUMN_PAD + STEP, cy, Math.max(NARROWEST, inner - STEP), depth + 1);
      cy += h + COLUMN_GAP;
    }
    column.gaps.push({ y: cy - COLUMN_GAP / 2, index: column.children.length });
    // An empty column keeps room for one card's worth of nothing, to be dropped on.
    const bottom = column.children.length ? cy - COLUMN_GAP + COLUMN_PAD : cy + COLUMN_PAD * 3;
    column.height = bottom - y;
    return column.height;
  };
  for (const stack of tops) {
    const p = at(stack);
    lay(stack, p.x, p.y, widthOf(stack), 0);
  }
  return { columns, cards };
}

/** A column as a box of the surface, for the links and what the view shows. */
export function columnBox(column: LaidColumn): CardBox {
  return {
    id: column.id,
    x: column.at.x + column.width / 2,
    y: column.at.y + column.height / 2,
    w: column.width,
    h: column.height,
  };
}

/**
 * The column a point of the surface is over: the one deepest in, of those
 * not left out (what is being moved, and what lies in it); none where it is
 * over none.
 */
export function columnAt(
  columns: readonly LaidColumn[],
  point: Point,
  leftOut: (id: string) => boolean = () => false,
): LaidColumn | null {
  for (let i = columns.length - 1; i >= 0; i--) {
    const c = columns[i];
    if (leftOut(c.id)) continue;
    if (
      point.x >= c.at.x &&
      point.x <= c.at.x + c.width &&
      point.y >= c.at.y &&
      point.y <= c.at.y + c.height
    )
      return c;
  }
  return null;
}

/** The place in a column nearest a point; the end of a folded column, which shows no places. */
export function gapAt(column: LaidColumn, y: number): Gap {
  let best: Gap = { y: column.at.y + column.height, index: column.children.length };
  let distance = Infinity;
  for (const gap of column.gaps) {
    const d = Math.abs(gap.y - y);
    if (d < distance) {
      distance = d;
      best = gap;
    }
  }
  return best;
}

/**
 * What something dropped at a place of a column is put before, as
 * `putInStack` takes it. A stack's snippets are read before its stacks,
 * so snippets go before the next snippet after the place, or at the end
 * of the snippets; stacks alone before the next stack, or at the end.
 */
export function droppedBefore(
  column: Pick<LaidColumn, 'children'>,
  index: number,
  stacksOnly: boolean,
): string | null {
  const kind = stacksOnly ? 'stack' : 'snippet';
  return column.children.slice(index).find((c) => c.kind === kind)?.id ?? null;
}

/**
 * What is on a surface, in the order it is read: what lies on the ground
 * from the top down and from left to right (as `readingOrder` reads), each
 * stack followed by what it holds in its order, its snippets and then its
 * stacks, at every depth; then what stands at the edge, in the order given.
 * With `drawnOnly`, what lies in a stack that is drawn folded is left out.
 */
export function surfaceOrder(
  placed: readonly Pick<SnippetRecord, 'id' | 'at'>[],
  edge: readonly string[],
  stacks: ReadonlyMap<string, StackRecord>,
  drawnOnly = false,
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (id: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    out.push(id);
    const stack = stacks.get(id);
    if (!stack || (drawnOnly && foldedOf(stack))) return;
    for (const s of stack.snippets) add(s);
    for (const s of stack.stacks) add(s);
  };
  for (const id of readingOrder(placed.filter((n) => n.at))) add(id);
  for (const id of edge) add(id);
  return out;
}
