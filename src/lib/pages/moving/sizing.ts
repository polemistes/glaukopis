/**
 * A box on a page, dragged: by one of its sides or corners to another size, or
 * by its inside to another place, taking hold of the edges of what is there
 * (`snapping.ts`); and what it is then said to be. Plain functions over the map
 * of a page, in points from its top left corner, tested on their own.
 *
 * A box says its place from the sides it is said by. One that is said from
 * the outer margin, or from the foot, keeps being said from there; one said
 * from both sides of a margin without a width keeps both; any other is said
 * from the inner margin and the top, as a box that is drawn is
 * (`placeSaid` in `drawn-boxes.ts`).
 */

import type { BoxSaid, MapBox, Margin, PageMap } from '$lib/api/pages';
import { PT_PER } from '../adjusting';
import type { Rect } from '../drawn-boxes';
import { endsOf } from '../shapes/runs';
import { aroundOf, held, heldInForm, heldWhole, type Edges } from '../snapping';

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
const HANDLES: readonly Exclude<Handle, 'whole'>[] = [
  'top-left',
  'top',
  'top-right',
  'right',
  'foot-right',
  'foot',
  'foot-left',
  'left',
];

/** So thin a box is a line, in points: it is only made longer. */
const THIN = 4;

/** What a box is made larger by: a line by its ends, but one that was drawn, whose ends are moved any way (`shapes/`); and an image that was placed, which is as high as it is wide in its form, by its corners. */
export function handlesOf({
  carries,
  width,
  height,
  shape,
}: MapBox): readonly Exclude<Handle, 'whole'>[] {
  if (endsOf(shape)) return [];
  if (Math.min(width, height) < THIN) return width > height ? ['left', 'right'] : ['top', 'foot'];
  return carries === 'figure' ? HANDLES.filter((one) => one.includes('-')) : HANDLES;
}

/** A box is never made smaller than this, either way. */
export const LEAST_BOX = 2 * PT_PER.mm;

const round = (points: number) => Math.round(points * 100) / 100;

/** How something is dragged. */
export interface Drag {
  /** What it takes hold of, no farther from it than `within`. */
  edges: Edges;
  within: number;
  /** So many degrees it stands turned about its middle. */
  turn?: number;
  /** Only across or only up and down, whichever is more. */
  straight?: boolean;
  /** It keeps its form where it is dragged by a corner. */
  form?: boolean;
  /** It takes hold of nothing, not of its own place across either (Alt). */
  free?: boolean;
}

/** So many times as far one way as the other something is dragged before it leaves its place the other way. */
const ASIDE = 3;

/**
 * Where a box is once it is dragged so far by its inside: its size stays. What is dragged
 * up or down keeps its place across, and the other way, until it is taken well
 * aside. As much of the page as it takes, turned or not, takes hold of the edges near it.
 */
function moved(rect: Rect, by: readonly [number, number], drag: Drag): Rect {
  let [across, down] = by;
  if (drag.straight) {
    if (Math.abs(across) > Math.abs(down)) down = 0;
    else across = 0;
  }
  const keepsAcross = !drag.free && Math.abs(down) > ASIDE * Math.abs(across);
  const keepsDown = !drag.free && Math.abs(across) > ASIDE * Math.abs(down);
  const around = aroundOf({ ...rect, x: rect.x + across, y: rect.y + down }, drag.turn);
  const held = heldWhole(around, drag.edges, drag.within);
  return {
    ...rect,
    x: keepsAcross ? rect.x : round(rect.x + across + held.x - around.x),
    y: keepsDown ? rect.y : round(rect.y + down + held.y - around.y),
  };
}

/**
 * The same by a side or a corner of what stands turned, or keeps its form: it is made larger along its own sides, and
 * the side or the corner over against the handle stays where it is on the page. What stands upright takes hold of the
 * edges by the corner.
 */
function grown(rect: Rect, handle: Handle, by: readonly [number, number], drag: Drag): Rect {
  const a = ((drag.turn ?? 0) * Math.PI) / 180;
  const [cos, sin] = [Math.cos(a), Math.sin(a)];
  const [along, over] = [by[0] * cos + by[1] * sin, by[1] * cos - by[0] * sin];
  const across = handle.endsWith('right') ? 1 : handle.endsWith('left') ? -1 : 0;
  const down = handle.startsWith('foot') ? 1 : handle.startsWith('top') ? -1 : 0;
  let width = Math.max(least(rect.width), rect.width + across * along);
  let height = Math.max(least(rect.height), rect.height + down * over);
  if (drag.form && across && down) {
    const times = Math.max(width / rect.width, height / rect.height);
    [width, height] = [rect.width * times, rect.height * times];
    if (!drag.turn) {
      const stays = {
        x: across > 0 ? rect.x : rect.x + rect.width,
        y: down > 0 ? rect.y : rect.y + rect.height,
      };
      const corner = { x: stays.x + across * width, y: stays.y + down * height };
      const at = heldInForm(stays, corner, drag.edges, drag.within);
      const [wide, high] = [Math.abs(at.x - stays.x), Math.abs(at.y - stays.y)];
      if (wide >= least(rect.width) && high >= least(rect.height)) [width, height] = [wide, high];
    }
  }
  const [x, y] = [(across * (width - rect.width)) / 2, (down * (height - rect.height)) / 2];
  const middle = {
    x: rect.x + rect.width / 2 + x * cos - y * sin,
    y: rect.y + rect.height / 2 + x * sin + y * cos,
  };
  return {
    x: round(middle.x - width / 2),
    y: round(middle.y - height / 2),
    width: round(width),
    height: round(height),
  };
}

/** A box is not made smaller than this, unless it is so already, as a line is. */
const least = (size: number) => Math.min(LEAST_BOX, size);

/**
 * Where a box is once one of its handles is dragged so far, across and down:
 * a side or a corner that moves is brought to the edges near it, and the
 * opposite one stays; the inside moves all of it, its size kept.
 */
export function dragged(
  rect: Rect,
  handle: Handle,
  [across, down]: readonly [number, number],
  drag: Drag,
): Rect {
  if (handle === 'whole') return moved(rect, [across, down], drag);
  if (drag.turn || (drag.form && handle.includes('-')))
    return grown(rect, handle, [across, down], drag);
  const { edges, within } = drag;
  let [left, right] = [rect.x, rect.x + rect.width];
  let [top, foot] = [rect.y, rect.y + rect.height];
  const [wide, high] = [least(rect.width), least(rect.height)];
  if (handle.endsWith('left')) left = Math.min(held(left + across, edges.xs, within), right - wide);
  if (handle.endsWith('right'))
    right = Math.max(held(right + across, edges.xs, within), left + wide);
  if (handle.startsWith('top')) top = Math.min(held(top + down, edges.ys, within), foot - high);
  if (handle.startsWith('foot')) foot = Math.max(held(foot + down, edges.ys, within), top + high);
  return {
    x: round(left),
    y: round(top),
    width: round(right - left),
    height: round(foot - top),
  };
}

/** The page that a box stands on, as its place is said from it; and the panel of it, where the box stands in one. */
type On = Pick<PageMap, 'left' | 'margins'> & Pick<MapBox, 'panel'>;

/** What a box's place is told from: its margins, or the edges of the page where it says so or there are none. */
function frameOf(
  { margins, panel }: On,
  from: unknown,
): { margins: Record<Margin, number>; page: boolean } {
  const page = from === 'page' || !margins;
  if (page) return { margins: { inner: 0, outer: 0, top: 0, foot: 0 }, page };
  const { inner, outer } = panel ?? margins;
  return { margins: { ...margins, inner, outer }, page };
}

/** How far each side of a box is from the margin it is told from, inwards; below nought where it is past that. */
export function sidesOf(
  map: On,
  page: { width: number; height: number },
  { x, y, width, height }: Rect,
  from?: unknown,
): Record<Margin, number> {
  const { margins } = frameOf(map, from);
  // The inner margin is at the spine: at the right of a page that stands at the left of it.
  const [atLeft, atRight] = map.left ? ['outer', 'inner'] : ['inner', 'outer'];
  // What stands in a panel is placed from that as from a page.
  const { x: begins, width: wide } = map.panel ?? { x: 0, width: page.width };
  const left = x - begins - margins[atLeft as Margin];
  const right = begins + wide - margins[atRight as Margin] - (x + width);
  return {
    [atLeft]: left,
    [atRight]: right,
    top: y - margins.top,
    foot: page.height - margins.foot - (y + height),
  } as Record<Margin, number>;
}

const MARGINS: readonly Margin[] = ['inner', 'outer', 'top', 'foot'];

/** Whether something is said of a setting: a design tells what nobody said as nothing. */
const says = (said: Readonly<Record<string, unknown>>, name: string) =>
  said[name] !== null && said[name] !== undefined;

/** Whether two lengths are the same, as near as what is dragged is told. */
const alike = (a: number, b: number) => Math.abs(a - b) < 0.02;

/**
 * How far a box is said to be from each side for it to stand where it does, placed from the margins of its page or from
 * its edges (`to`): from the sides that it is said from now, and from both of two where nothing says how large it is
 * between them. How high it is may follow from what is in it, and not from where it stands: then the top alone is said.
 */
export function placedFrom(
  map: On,
  page: { width: number; height: number },
  rect: Rect,
  said: Readonly<Record<string, unknown>>,
  to: unknown,
  fills = false,
): Partial<Record<Margin, number>> {
  const left = map.left && said.onFacing !== 'same';
  const [was, now] = [said.from, to].map((from) => sidesOf({ ...map, left }, page, rect, from));
  const isToFoot = fills || alike(was.foot, 0);
  const across: Margin[] = says(said, 'width') ? [] : ['inner', 'outer'];
  const down: Margin[] = says(said, 'height') || !isToFoot ? [] : ['top', 'foot'];
  const own = MARGINS.filter((side) => says(said, side));
  const first = (one: Margin, other: Margin): Margin[] =>
    own.includes(one) || own.includes(other) ? [] : [one];
  const sides = new Set([
    ...own,
    ...across,
    ...down,
    ...first('inner', 'outer'),
    ...first('top', 'foot'),
  ]);
  return Object.fromEntries([...sides].map((side) => [side, round(now[side])]));
}

/**
 * What a box says of where it stands and how large it is, once it is at
 * another place or of another size than it was (`was`): from the sides that `said` says it from,
 * which is all that is said of it now. Along a side that it was neither moved nor made larger
 * nothing is said. How wide it is, is said with its place, since it would else
 * go on to the margin; how high it is, where it was made higher, where that is said already, and of
 * one that goes on to the foot of the page (`fills`), as the box of the main text does.
 */
export function placeOf(
  map: On,
  page: { width: number; height: number },
  rect: Rect,
  said: Readonly<Record<string, unknown>>,
  was: Rect,
  fills = false,
): BoxSaid {
  const { page: fromPage } = frameOf(map, said.from);
  // At the same place on both of two pages that face each other it is said at the left as at the right.
  const left = map.left && said.onFacing !== 'same';
  const sides = sidesOf({ ...map, left }, page, rect, said.from);
  const out: BoxSaid = {};
  // Where a page has no margins to tell, it is said from its edges, as a box that is drawn there is.
  if (fromPage && said.from !== 'page') out.from = 'page';
  const along = (
    [one, other, size]: readonly [Margin, Margin, 'width' | 'height'],
    at: 'x' | 'y',
  ) => {
    const larger = !alike(rect[size], was[size]);
    if (alike(rect[at], was[at]) && !larger) return;
    if (says(said, one) && says(said, other) && !says(said, size)) {
      out[one] = round(sides[one]);
      out[other] = round(sides[other]);
      return;
    }
    const from = says(said, other) && !says(said, one) ? other : one;
    out[from] = round(sides[from]);
    if (size === 'width' || fills || larger || says(said, size)) out[size] = round(rect[size]);
  };
  along(['inner', 'outer', 'width'], 'x');
  along(['top', 'foot', 'height'], 'y');
  return out;
}
