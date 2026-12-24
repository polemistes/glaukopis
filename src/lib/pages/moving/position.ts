/**
 * *Position* of an image, a table or an equation of a text: in line, where it was written, or on the
 * page at the top of the text, at its foot, or wherever it was let go; how far across it stands there;
 * and whether that is the page of the text before it or of the text after it. In line it is a thing of
 * its text; else it is the box that it became when it was given a place (`placing.ts`), which says no
 * more of this than where it stands (`top`, `foot`, `inner`, `outer`) and `with: 'after'`. Plain
 * functions, tested on their own.
 */

import type { PageMap } from '$lib/api/pages';
import { placeSaid, type Rect } from '../drawn-boxes';

export type Position = 'line' | 'top' | 'foot' | 'free';
export type Across = 'start' | 'middle' | 'end';

const isSaid = (value: unknown) => value !== undefined && value !== null;

/** Where a box on the page stands, as it is said. */
export function positionOf(said: Readonly<Record<string, unknown>>): Exclude<Position, 'line'> {
  const { from, top, foot, height } = said;
  if ((isSaid(from) && from !== 'margins') || isSaid(height)) return 'free';
  if (top === 0 && !isSaid(foot)) return 'top';
  return foot === 0 && !isSaid(top) ? 'foot' : 'free';
}

/** What is said for it to stand there; what is undefined is said no more. */
export function saidAt(
  position: Exclude<Position, 'line'>,
  map: Pick<PageMap, 'left' | 'margins'>,
  page: { width: number },
  area: Rect,
): Record<string, unknown> {
  const { from, inner, top, width } = placeSaid(map, page, area);
  if (position === 'free')
    return { from, inner, outer: undefined, top, foot: undefined, width, height: undefined };
  const [over, under] = position === 'top' ? [0, undefined] : [undefined, 0];
  return { from: undefined, top: over, foot: under, height: undefined };
}

/** Which edge of the text of the page is at the left, and which at the right: the inner is that at the spine. */
const edges = ({ left }: Pick<PageMap, 'left'>) =>
  left ? (['outer', 'inner'] as const) : (['inner', 'outer'] as const);
/** So near, in points, is there. */
const NEAR = 0.6;

/** Where something stands between the sides of the text of its page; nothing where it is at neither side nor in the middle. */
export function acrossOf(
  map: Pick<PageMap, 'left' | 'margins'>,
  page: { width: number },
  { x, width }: Rect,
): Across | null {
  const [atLeft, atRight] = edges(map).map((edge) => map.margins?.[edge] ?? 0);
  const before = x - atLeft;
  const after = page.width - atRight - (x + width);
  if (Math.abs(before) < NEAR && after > -NEAR) return 'start';
  if (Math.abs(after) < NEAR) return 'end';
  return Math.abs(before - after) < NEAR ? 'middle' : null;
}

/** What is said for it to stand there, so wide as it is. */
export function saidAcross(
  across: Across,
  map: Pick<PageMap, 'left' | 'margins'>,
  page: { width: number },
  { width }: Rect,
): Record<string, unknown> {
  const [left, right] = edges(map);
  if (across === 'middle') {
    const { inner = 0, outer = 0 } = map.margins ?? {};
    const room = page.width - inner - outer - width;
    return { inner: Math.round(room * 50) / 100, outer: undefined };
  }
  const [edge, other] = across === 'start' ? [left, right] : [right, left];
  return { [edge]: 0, [other]: undefined };
}
