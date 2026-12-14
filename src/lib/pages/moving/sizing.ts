/**
 * A box on a page, dragged (the plan of the new typesetting, step 19): by one
 * of its sides or corners to another size, or by its inside to another place,
 * taking hold of the edges of what is there (`snapping.ts`); and what it is
 * then said to be. Plain functions over the map of a page, in points from its
 * top left corner, tested on their own.
 *
 * A box says its place from the sides it is said by. One that is said from
 * the outer margin, or from the foot, keeps being said from there; one said
 * from both sides of a margin without a width keeps both; any other is said
 * from the inner margin and the top, as a box that is drawn is
 * (`placeSaid` in `drawn-boxes.ts`).
 */

import type { BoxSaid, Margin, PageMap } from '$lib/api/pages';
import { PT_PER } from '../adjusting';
import type { Rect } from '../drawn-boxes';
import { held, heldWhole, type Edges } from '../snapping';

/** What a box is taken hold of by: its inside, which moves it whole, a side, or a corner. */
export type Handle =
  | 'whole'
  | 'left'
  | 'right'
  | 'top'
  | 'foot'
  | 'top-left'
  | 'top-right'
  | 'foot-left'
  | 'foot-right';

/** The sides and corners, in the order they are drawn. */
export const HANDLES: readonly Exclude<Handle, 'whole'>[] = [
  'top-left',
  'top',
  'top-right',
  'right',
  'foot-right',
  'foot',
  'foot-left',
  'left',
];

/** A box is never made smaller than this, either way. */
export const LEAST_BOX = 2 * PT_PER.mm;

const round = (points: number) => Math.round(points * 100) / 100;

/**
 * Where a box is once one of its handles is dragged so far, across and down:
 * a side or a corner that moves is brought to the edges near it, and the
 * opposite one stays; the inside moves all of it, its size kept.
 */
export function dragged(
  rect: Rect,
  handle: Handle,
  [across, down]: readonly [number, number],
  edges: Edges,
  within: number,
): Rect {
  if (handle === 'whole') {
    const moved = { ...rect, x: rect.x + across, y: rect.y + down };
    const at = heldWhole(moved, edges, within);
    return { ...at, x: round(at.x), y: round(at.y) };
  }
  let [left, right] = [rect.x, rect.x + rect.width];
  let [top, foot] = [rect.y, rect.y + rect.height];
  if (handle.endsWith('left'))
    left = Math.min(held(left + across, edges.xs, within), right - LEAST_BOX);
  if (handle.endsWith('right'))
    right = Math.max(held(right + across, edges.xs, within), left + LEAST_BOX);
  if (handle.startsWith('top'))
    top = Math.min(held(top + down, edges.ys, within), foot - LEAST_BOX);
  if (handle.startsWith('foot'))
    foot = Math.max(held(foot + down, edges.ys, within), top + LEAST_BOX);
  return {
    x: round(left),
    y: round(top),
    width: round(right - left),
    height: round(foot - top),
  };
}

/** What a box's place is told from: its margins, or the edges of the page where it says so or there are none. */
function frameOf(
  map: Pick<PageMap, 'margins'>,
  from: unknown,
): { margins: Record<Margin, number>; page: boolean } {
  const page = from === 'page' || !map.margins;
  const none = { inner: 0, outer: 0, top: 0, foot: 0 };
  return { margins: page ? none : map.margins!, page };
}

/** How far each side of a box is from the margin it is told from, inwards; below nought where it is past that. */
export function sidesOf(
  map: Pick<PageMap, 'left' | 'margins'>,
  page: { width: number; height: number },
  { x, y, width, height }: Rect,
  from?: unknown,
): Record<Margin, number> {
  const { margins } = frameOf(map, from);
  // The inner margin is at the spine: at the right of a page that stands at the left of it.
  const [atLeft, atRight] = map.left ? ['outer', 'inner'] : ['inner', 'outer'];
  const left = x - margins[atLeft as Margin];
  const right = page.width - margins[atRight as Margin] - (x + width);
  return {
    [atLeft]: left,
    [atRight]: right,
    top: y - margins.top,
    foot: page.height - margins.foot - (y + height),
  } as Record<Margin, number>;
}

/** Whether something is said of a setting: a design tells what nobody said as nothing. */
const says = (said: Readonly<Record<string, unknown>>, name: string) =>
  said[name] !== null && said[name] !== undefined;

/**
 * What a box says of where it stands and how large it is, once it is at
 * another place or of another size: from the sides that `said` says it from,
 * which is all that is said of it now. Its size is said where it was dragged
 * to another, or is said already.
 */
export function placeOf(
  map: Pick<PageMap, 'left' | 'margins'>,
  page: { width: number; height: number },
  rect: Rect,
  said: Readonly<Record<string, unknown>>,
  resized: boolean,
): BoxSaid {
  const { page: fromPage } = frameOf(map, said.from);
  const sides = sidesOf(map, page, rect, said.from);
  const out: BoxSaid = {};
  // Where a page has no margins to tell, it is said from its edges, as a box that is drawn there is.
  if (fromPage && said.from !== 'page') out.from = 'page';
  const along = (
    [one, other, size]: readonly [Margin, Margin, 'width' | 'height'],
    length: number,
  ) => {
    if (says(said, one) && says(said, other) && !says(said, size)) {
      out[one] = round(sides[one]);
      out[other] = round(sides[other]);
      return;
    }
    const from = says(said, other) && !says(said, one) ? other : one;
    out[from] = round(sides[from]);
    if (resized || says(said, size)) out[size] = round(length);
  };
  along(['inner', 'outer', 'width'], rect.width);
  along(['top', 'foot', 'height'], rect.height);
  return out;
}
