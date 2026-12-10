/**
 * A surface of cards, laid out (`docs/plans/the-inbox-and-surfaces.md`,
 * stage 2, *On a surface*): what lies where on the ground and how large,
 * from the surface's own tree, the places and the sizes alone.
 *
 * **What is seen is the surface's own tree.** The top is the surface; each
 * thing that stands directly under it lies on the ground as a card, at its
 * place in the top's map of places, and all that stands under a thing is
 * inside its card (`inside.ts`). Nothing lies in one place and is kept in
 * another. What has no place yet (it never was let go anywhere, or its place
 * has not arrived from another computer) lies in lines under all that has,
 * and is as much a card as any.
 *
 * A card is **collapsed** until it is expanded: of the size cards have (the
 * usual, or the one the writer gave it; a picture as high as its picture),
 * it shows its name and how its text begins. **Expanded** it shows all of
 * it and scrolls: a card of text as high as its text up to a most, one with
 * elements under it a little wider and a good deal higher, with the cards of
 * what it holds inside; never lower than it was collapsed. Expanded it has a size of its own where the writer
 * gave it one, which is then exactly its size. Whether it is expanded and
 * both sizes are kept with the element (`card`, `expanded`).
 */

import { cardHeight, cardWidth } from '$lib/notebook/model/places';
import {
  APART,
  CARD_HEIGHT,
  CARD_WIDTH,
  inLines,
  PER_LINE,
  pictureCardSize,
  type OwnSize,
  type Point,
} from '$lib/surface/layout';
import {
  EDGES,
  expandable,
  HEAD,
  layInside,
  measureKey,
  textHeight,
  type Inside,
  type InsideSource,
} from './inside';

/** How much wider than collapsed an expanded card with elements under it is, where it was given no width. */
export const WIDER = 80;
/** The most an expanded card of text is high, where it was given no height. */
export const TEXT_MOST = 420;
/** The most an expanded card with elements under it is high, where it was given no height. */
export const HOLDING_MOST = 560;
/** The least an expanded card is high. */
export const EXPANDED_LEAST = 64;
/** The room the bar takes at the right of a card that shows less than it holds, by which it is scrolled. */
export const SCROLLBAR = 10;

/** What the layout of the ground reads, besides what the inside of a card does. */
export interface CardsSource extends InsideSource {
  /** The surface: the top of its tree. */
  top: string;
  /** The places of what lies on the ground, by id. */
  places: Readonly<Record<string, Point>>;
  /** The size the writer gave a card collapsed. */
  sizeOf: (id: string) => OwnSize | null | undefined;
  /** The size the writer gave a card expanded. */
  expandedSizeOf: (id: string) => OwnSize | null | undefined;
  /** How wide the picture a card is is of itself, in its pixels, where that is known. */
  pictureWide?: (id: string) => number | undefined;
}

/** A card on the ground. */
export interface LaidCard {
  id: string;
  at: Point;
  width: number;
  height: number;
  /** Whether it has more to show than it shows collapsed. */
  expandable: boolean;
  expanded: boolean;
  /** Whether it is a picture and nothing else. */
  picture: boolean;
  /** What it holds directly, in the order of the tree. */
  holds: readonly string[];
  /** How many it holds, at every depth. */
  count: number;
  /** What it holds laid out inside it, where it is expanded and holds anything. */
  inside: Inside | null;
  /** Whether the writer gave it its place: else it lies where the layout put it. */
  placed: boolean;
}

const own = (n: number | null | undefined): number | null => (n && n > 0 ? n : null);

/** How many stand under an element, at every depth. */
export function countUnder(under: (id: string) => readonly string[], id: string): number {
  let n = 0;
  const stack = [...under(id)];
  while (stack.length) {
    const next = stack.pop()!;
    n++;
    stack.push(...under(next));
  }
  return n;
}

/** The size of a card collapsed: the writer's, or the usual; a picture as high as its picture. */
export function collapsedSize(source: CardsSource, id: string): { width: number; height: number } {
  const given = source.sizeOf(id);
  const says = source.says(id);
  if (says.picture?.ratio)
    return pictureCardSize(given, {
      ratio: says.picture.ratio,
      wide: source.pictureWide?.(id),
      named: says.named,
    });
  return { width: own(given?.width) ?? CARD_WIDTH, height: own(given?.height) ?? CARD_HEIGHT };
}

/** A card with its size, before it has a place. */
export type Sized = Omit<LaidCard, 'at' | 'placed'>;

/** The card of an element as it lies on the ground, wherever it stands now: collapsed or expanded, with its size. */
export function sizedCard(source: CardsSource, id: string): Sized {
  const holds = source.under(id);
  const says = source.says(id);
  const can = expandable(says, holds.length);
  const expanded = can && source.expanded(id);
  const collapsed = collapsedSize(source, id);
  const base = {
    id,
    expandable: can,
    picture: !!says.picture,
    holds,
    count: holds.length ? countUnder(source.under, id) : 0,
  };
  if (!expanded) return { ...base, ...collapsed, expanded: false, inside: null };
  const given = source.expandedSizeOf(id);
  const width = cardWidth(own(given?.width) ?? collapsed.width + (holds.length ? WIDER : 0));
  const room = width - EDGES;
  let inside = holds.length ? layInside(source, id, room) : null;
  const shows =
    inside?.height ?? source.measured(measureKey(id, 'ground')) ?? textHeight(says.words, room);
  const most = holds.length ? HOLDING_MOST : TEXT_MOST;
  // As high as what it shows, up to the most; and no lower than it was collapsed, so that expanding never makes a card smaller.
  const height = cardHeight(
    own(given?.height) ??
      Math.max(EXPANDED_LEAST, collapsed.height, Math.min(most, HEAD + shows + EDGES)),
  );
  // Where it shows less than it holds, the cards inside leave room for the bar it is scrolled by.
  if (inside && HEAD + inside.height + EDGES > height)
    inside = layInside(source, id, room - SCROLLBAR);
  return { ...base, width, height, expanded: true, inside };
}

/**
 * What lies on the ground, in the order it is drawn: the order of the tree
 * under the top, the last over the others. What has no place lies in lines
 * under all that has.
 */
export function layCards(source: CardsSource): LaidCard[] {
  const all = source.under(source.top).map((id) => sizedCard(source, id));
  const placed = all.filter((c) => source.places[c.id]);
  const loose = all.filter((c) => !source.places[c.id]);
  const left = placed.length ? Math.min(...placed.map((c) => source.places[c.id].x)) : 0;
  const top = placed.length
    ? Math.max(...placed.map((c) => source.places[c.id].y + c.height)) + APART
    : 0;
  const lines = inLines({ x: left, y: top }, loose, PER_LINE);
  const where = new Map(loose.map((c, i) => [c.id, lines[i]]));
  return all.map((c) => {
    const at = source.places[c.id];
    return at
      ? { ...c, at: { x: at.x, y: at.y }, placed: true }
      : { ...c, at: where.get(c.id)!, placed: false };
  });
}

/** Two whose tops are no further apart than this are read as one line. */
const SAME_LINE = 60;

/**
 * Everything on the surface in the order it is read: what lies on the
 * ground from the top down, those near in height as one line, from the
 * left; each followed by all that stands under it, in the order of the tree.
 */
export function readingOrder(
  cards: readonly LaidCard[],
  under: (id: string) => readonly string[],
): string[] {
  const sorted = [...cards].sort((a, b) => a.at.y - b.at.y || a.at.x - b.at.x);
  const lines: LaidCard[][] = [];
  for (const c of sorted) {
    const line = lines[lines.length - 1];
    if (line && c.at.y - line[0].at.y <= SAME_LINE) line.push(c);
    else lines.push([c]);
  }
  const out: string[] = [];
  const add = (id: string) => {
    out.push(id);
    for (const child of under(id)) add(child);
  };
  for (const line of lines)
    for (const c of line.sort((a, b) => a.at.x - b.at.x || a.at.y - b.at.y)) add(c.id);
  return out;
}
