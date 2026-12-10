/**
 * What a drag on a surface of cards will do, and what the surface shows of
 * it before it is let go (`docs/plans/the-inbox-and-surfaces.md`, stage 2,
 * *On a surface*). What is seen is the surface's own tree, so every drop
 * says where a thing stands from then:
 *
 * | Over                                  | Shown                        | Let go                                        |
 * | ------------------------------------- | ---------------------------- | --------------------------------------------- |
 * | the ground                            | an outline where each lies   | it stands under the top, and lies there       |
 * | a card that holds nothing             | the card lit                 | a new element holds the two, the card first   |
 * | a collapsed card that holds elements  | the card lit                 | it goes into it, last                         |
 * | the head of an expanded such card     | the card lit                 | the same                                      |
 * | inside an expanded card               | a line between two cards, or | it stands there; into the card lit, last      |
 * |                                       | a collapsed card in it lit   |                                               |
 *
 * The pointer itself decides what it is over, not the outline of what is
 * dragged. There is ground everywhere: nothing is refused. Several dragged
 * together lie as they lay to each other; what had no place of its own (a
 * card inside another) lies one under another from the pointer, and what is
 * brought from elsewhere in lines.
 */

import { letGoAt } from '$lib/surface/geometry';
import { inLines, PER_LINE, type Point } from '$lib/surface/layout';
import type { LaidCard } from './cards';
import { HEAD, targetInside } from './inside';

/** Something dragged: where it lies on the ground now (none where it lies inside another, or is not made yet), and its size as it will lie. */
export interface Dragged {
  id: string;
  at: Point | null;
  width: number;
  height: number;
}

/** What letting go does. */
export type Drop =
  /** Each lies on the ground at a point, and stands under the top. */
  | { kind: 'ground'; ids: string[]; points: Record<string, Point> }
  /** They go under an element, before the one at a place among what it holds; last where no place is given. */
  | { kind: 'into'; ids: string[]; parent: string; index: number | null }
  /** A new element holds the card dropped on and what is dragged, the card first. */
  | { kind: 'gather'; onto: string; ids: string[] };

/** What the surface shows while something is dragged. */
export type Shown =
  /** An outline where each will lie. */
  | { kind: 'outline'; boxes: { at: Point; width: number; height: number }[] }
  /** A line between two cards inside the card `card` on the ground, at a height of what scrolls in it. */
  | { kind: 'line'; card: string; y: number; left: number; width: number }
  /** A card lit, on the ground or inside another. */
  | { kind: 'lit'; id: string };

/** How far one under another lies, of several that had no place. */
export const UNDER = 30;
/** How many outlines are drawn at most: of more, one around them all. */
export const OUTLINES = 60;

export interface DropContext {
  /** What lies on the ground, in the order it is drawn. */
  cards: readonly LaidCard[];
  /** Where the pointer is, in pixels of the surface. */
  point: Point;
  dragged: readonly Dragged[];
  /** How far the pointer has moved since the press, in pixels of the surface. */
  by: Point;
  /** How far a card on the ground is scrolled. */
  scrollOf: (id: string) => number;
  /** What is passed over, as under the pointer: what is dragged and all under it. */
  leftOut: (id: string) => boolean;
  /** Whether what had no place lies in lines from the pointer, not one under another: what is brought from elsewhere. */
  inLines?: boolean;
}

/**
 * Where each of what is dragged would lie, let go on ground: those with a
 * place moved as the pointer was, the others from the pointer, one under
 * another or, with `lines`, in lines.
 */
export function landing(
  dragged: readonly Dragged[],
  by: Point,
  point: Point,
  lines = false,
): Point[] {
  const from = letGoAt(point);
  const loose = dragged.filter((d) => !d.at);
  const places = lines
    ? inLines(from, loose, PER_LINE)
    : loose.map((_, i) => ({ x: from.x + UNDER * i, y: from.y + UNDER * i }));
  let next = 0;
  return dragged.map((d) =>
    d.at ? { x: Math.round(d.at.x + by.x), y: Math.round(d.at.y + by.y) } : places[next++],
  );
}

/** The outlines of where things will lie: one for each, or of very many one around them all. */
function outlines(dragged: readonly Dragged[], at: readonly Point[]): Shown {
  const boxes = dragged.map((d, i) => ({ at: at[i], width: d.width, height: d.height }));
  if (boxes.length <= OUTLINES) return { kind: 'outline', boxes };
  const left = Math.min(...boxes.map((b) => b.at.x));
  const top = Math.min(...boxes.map((b) => b.at.y));
  return {
    kind: 'outline',
    boxes: [
      {
        at: { x: left, y: top },
        width: Math.max(...boxes.map((b) => b.at.x + b.width)) - left,
        height: Math.max(...boxes.map((b) => b.at.y + b.height)) - top,
      },
    ],
  };
}

/** The card on the ground under a point, the last drawn first, of those not left out. */
export function cardUnder(
  cards: readonly LaidCard[],
  point: Point,
  leftOut: (id: string) => boolean = () => false,
): LaidCard | null {
  for (let i = cards.length - 1; i >= 0; i--) {
    const c = cards[i];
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

export function dropAt(c: DropContext): { drop: Drop; shown: Shown } | null {
  if (!c.dragged.length) return null;
  const ids = c.dragged.map((d) => d.id);
  const over = cardUnder(c.cards, c.point, c.leftOut);
  if (!over) {
    const at = landing(c.dragged, c.by, c.point, c.inLines);
    return {
      drop: { kind: 'ground', ids, points: Object.fromEntries(ids.map((id, i) => [id, at[i]])) },
      shown: outlines(c.dragged, at),
    };
  }
  const lit: Shown = { kind: 'lit', id: over.id };
  if (!over.holds.length) return { drop: { kind: 'gather', onto: over.id, ids }, shown: lit };
  const within = c.point.y - over.at.y - HEAD;
  if (!over.inside || within < 0)
    return { drop: { kind: 'into', ids, parent: over.id, index: null }, shown: lit };
  const target = targetInside(over.inside, over.id, within + c.scrollOf(over.id), c.leftOut);
  if (target.kind === 'into')
    return {
      drop: { kind: 'into', ids, parent: target.id, index: null },
      shown: { kind: 'lit', id: target.id },
    };
  return {
    drop: { kind: 'into', ids, parent: target.parent, index: target.index },
    shown: { kind: 'line', card: over.id, y: target.y, left: target.left, width: target.width },
  };
}
