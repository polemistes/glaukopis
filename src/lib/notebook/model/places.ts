/**
 * Where a thing lies in a tree in which things are taken in, where whoever takes
 * it in puts it somewhere: the top left corner of its card (`Point`), and the
 * width of the card, none for the usual. All are whole numbers.
 */

import type { Point } from './types';

/** The usual width of a card, in pixels of the surface. */
export const CARD_WIDTH = 280;
const MIN_CARD_WIDTH = 160;
/** Wide enough for a picture to be looked at on its card. */
const MAX_CARD_WIDTH = 1600;
/** The room between a card and one put beside it. */
export const CARD_GAP = 24;

/** A width as it is kept: a whole number, between the narrowest and the widest. */
export function cardWidth(width: number): number {
  return Math.min(MAX_CARD_WIDTH, Math.max(MIN_CARD_WIDTH, Math.round(width)));
}

/** A place as the document holds it, or none where it is none. */
export function pointOf(value: unknown): Point | null {
  if (!value || typeof value !== 'object') return null;
  const { x, y } = value as { x?: unknown; y?: unknown };
  return typeof x === 'number' && typeof y === 'number' && Number.isFinite(x) && Number.isFinite(y)
    ? { x, y }
    : null;
}
