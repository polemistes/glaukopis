/**
 * Where a page that is dragged by the tab under it can be let go, among the pages as they are read:
 * a line between two of them, over the one it would stand before, or beside it where two are seen
 * that face each other. Plain functions, tested on their own; the same among all pages, small, is
 * in `all/layout.ts`.
 */

import { AROUND, type Laid } from '../laid';
import { atLeft, type Sides } from '../sides';

/** A place between two pages: before the page `to`, or after the last where `to` is one past that; and where its line is, in pixels of what is scrolled. */
export interface Slot {
  to: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The places before some pages, or after the last page where one past it is among them. */
export function slotsIn(laid: Laid, places: readonly number[], sides: Sides): Slot[] {
  const half = AROUND.between / 2;
  const count = laid.tops.length;
  return places.flatMap((to): Slot[] => {
    const isPast = to > count;
    const i = Math.min(to, count) - 1;
    if (i < 0) return [];
    const [x, y, width, height] = [laid.lefts[i], laid.tops[i], laid.widths[i], laid.heights[i]];
    if (!laid.two) return [{ to, x, y: isPast ? y + height + half : y - half, width, height: 0 }];
    // Before a page is at the side that it is read from, and at the spine where the page that faces it is there.
    const atRight = isPast !== !!sides.boundRight;
    const isSpine = atLeft(i + 1, sides) === atRight;
    const edge = atRight ? x + width + (isSpine ? 0 : half) : x - (isSpine ? 0 : half);
    return [{ to, x: edge, y, width: 0, height }];
  });
}

/** The place whose line is nearest to a point. */
export function nearestTo(slots: readonly Slot[], x: number, y: number): Slot | null {
  const past = (at: number, from: number, long: number) => Math.max(from - at, at - from - long, 0);
  const far = (slot: Slot) => Math.hypot(past(x, slot.x, slot.width), past(y, slot.y, slot.height));
  let best: Slot | null = null;
  for (const slot of slots) if (!best || far(slot) < far(best)) best = slot;
  return best;
}
