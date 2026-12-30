/**
 * What is added to a page by drawing it: a box, a picture, a line or a
 * shape; and what is drawn point by point (`drawing-freeform.svelte.ts`). Plain functions, tested on their own: where what is drawn between
 * two points comes to stand, holding on to the edges of what is there
 * (`snapping.ts`), what a box of each kind says (`BoxSaid`), and its size in
 * words.
 *
 * Each is a box that was drawn on its page (`drawn-boxes.ts`), `empty`, so
 * that it is there though nothing is in it, and `away`, so that the texts of
 * the other boxes go round it: what is drawn has a place of its own.
 *
 * - A **box** carries nothing until it is said what it contains.
 * - A **shape** carries nothing and has a ground, square at first: what it is
 *   cut to is chosen afterwards (`shape`).
 * - A **line** goes from one point to another, whichever way that is: a shape
 *   that is open, of two points, in a box that is as large as the line reaches.
 * - A **freeform** shape is what its points say: closed it has a ground as a
 *   shape has, and open it is a line.
 * - A **picture** is a box with an element that has it and nothing else (`picture.ts`), as high as it comes to.
 * - An **image box** and an **element box** are boxes that wait for
 *   one: a dashed frame in the window, to drag one into, which prints nothing.
 */

import type { BoxSaid, PageMap } from '$lib/api/pages';
import { t } from '$lib/i18n';
import { placeSaid, type Rect } from '../drawn-boxes';
import { boxed, inSteps, isOpen, type Runs } from '../shapes/runs';
import { held, heldInForm, reachOf, type Edges, type Paper } from '../snapping';

/** What is drawn from one point to another. */
export type Added = 'box' | 'picture' | 'line' | 'shape' | 'image-frame' | 'element-frame';
/** What can be chosen in the menu *Add*, to be drawn. */
export type Adds = Added | 'freeform';

/** A point of a page, in points from its top left corner. */
export interface At {
  x: number;
  y: number;
}

/** How far the texts of the other boxes keep from what is drawn, in points; from a line less. */
export const AWAY = {
  box: 8,
  picture: 8,
  shape: 8,
  line: 4,
  'image-frame': 8,
  'element-frame': 8,
} as const;
/** How thick a line is drawn, in points. */
export const LINE = 1;
/** The ground of a shape, until another is chosen. */
export const SHAPE_GROUND = '#cccccc';

/** What comes of drawing: where it stands, which edges it holds on to, and of a line the points it goes between. */
export interface Drawn {
  rect: Rect;
  /** The edges that its sides hold on to, those upright by how far from the left and those lying by how far down. */
  held: Edges;
  ends?: [At, At];
}

const within = (n: number, least: number, most: number) => Math.min(most, Math.max(least, n));

/** A point brought to where something on its page can go and be printed. */
function onPaper({ x, y }: At, page: Paper): At {
  const { left, right, top, foot } = reachOf(page);
  return { x: within(x, left, right), y: within(y, top, foot) };
}

/** Of some edges those that a length stands at. */
const at = (all: readonly number[], ...lengths: number[]) =>
  all.filter((edge) => lengths.some((n) => Math.abs(edge - n) < 0.005));

/**
 * Where a corner comes of what has a form, so many times as high as it is wide, drawn from one corner towards a point:
 * as far as the point is the one way or the other, whichever makes it larger, and no farther than it can go; and to an
 * edge near one of its sides.
 */
function formed(from: At, to: At, form: number, edges: Edges, near: number, page: Paper): At {
  const [right, down] = [to.x >= from.x ? 1 : -1, to.y >= from.y ? 1 : -1];
  const wide = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y) / form);
  const corner = { x: from.x + right * wide, y: from.y + down * wide * form };
  const reach = reachOf(page);
  const room = {
    x: right > 0 ? reach.right - from.x : from.x - reach.left,
    y: down > 0 ? reach.foot - from.y : from.y - reach.top,
  };
  const width = Math.abs(heldInForm(from, corner, edges, near).x - from.x);
  const w = Math.min(width, room.x, room.y / form);
  return { x: from.x + right * w, y: from.y + down * w * form };
}

/** With Shift a line lies, stands upright, or goes aslant between the two: in steps of so many degrees. */
export const STEPS_OF_LINE = 45;

/** So near an edge, in points, a point takes hold of it: where something is begun, and where it is drawn to. With Alt neither does (`near` is nought there). */
export interface Near {
  from: number;
  to: number;
}

/** A line from one point to another, each brought to the edges near it, and the last to where the first is across or down: so it lies or stands upright where it nearly does. */
function lineBetween(a: At, b: At, edges: Edges, near: Near, straight: boolean): Drawn {
  const from = { x: held(a.x, edges.xs, near.from), y: held(a.y, edges.ys, near.from) };
  const to = straight
    ? inSteps(from, b, STEPS_OF_LINE)
    : {
        x: held(b.x, [from.x, ...edges.xs], near.to),
        y: held(b.y, [from.y, ...edges.ys], near.to),
      };
  const { rect } = boxed([{ open: true, points: [from, to] }], LINE)!;
  const ends = { xs: at(edges.xs, from.x, to.x), ys: at(edges.ys, from.y, to.y) };
  return { rect, held: ends, ends: [from, to] };
}

/**
 * What is drawn from one point to another: a box from corner to corner, or
 * a line; each side brought to an edge no farther than `by` points from it. What begins or ends beside the page
 * goes as far as the page is printed.
 * What has a `form` is so many times as high as it is wide.
 */
export function drawnBetween(
  added: Added,
  from: At,
  to: At,
  edges: Edges,
  by: number | Near,
  page: Paper,
  form?: number | null,
): Drawn {
  const near = typeof by === 'number' ? { from: by, to: by } : by;
  const [a, b] = [onPaper(from, page), onPaper(to, page)];
  if (added === 'line') return lineBetween(a, b, edges, near, !!form);
  const [x0, y0] = [held(a.x, edges.xs, near.from), held(a.y, edges.ys, near.from)];
  const { x: x1, y: y1 } = form
    ? formed({ x: x0, y: y0 }, b, form, edges, near.to, page)
    : { x: held(b.x, edges.xs, near.to), y: held(b.y, edges.ys, near.to) };
  const rect = {
    x: Math.min(x0, x1),
    y: Math.min(y0, y1),
    width: Math.abs(x1 - x0),
    height: Math.abs(y1 - y0),
  };
  return { rect, held: { xs: at(edges.xs, x0, x1), ys: at(edges.ys, y0, y1) } };
}

/** The least that is drawn, in points: less is a click, and nothing is drawn of it. */
export const LEAST = 2;

/** Whether something was drawn, and not only clicked. */
export const isDrawn = ({ rect, ends }: Drawn) =>
  ends ? longOf(ends) >= LEAST : rect.width >= LEAST && rect.height >= LEAST;

/** How long a line is. */
const longOf = ([a, b]: [At, At]) => Math.hypot(b.x - a.x, b.y - a.y);

/** What a box of a kind says, drawn where `rect` is on a page. */
export function saidOf(
  added: Added,
  { rect, ends }: Pick<Drawn, 'rect' | 'ends'>,
  map: Pick<PageMap, 'left' | 'margins'>,
  page: { width: number },
): BoxSaid {
  const place = placeSaid(map, page, rect);
  switch (added) {
    // It is as high as it comes to at its width.
    case 'picture': {
      const { height: _, ...wide } = place;
      return { carries: 'nothing', ...wide, away: AWAY.picture };
    }
    case 'shape':
      return {
        carries: 'nothing',
        ...place,
        empty: true,
        away: AWAY.shape,
        ground: SHAPE_GROUND,
        shape: 'square',
      };
    case 'line':
      return drawnSaid([{ open: true, points: ends ?? [] }], map, page) ?? {};
    case 'image-frame':
      return {
        carries: { figure: '' },
        ...place,
        empty: true,
        away: AWAY[added],
      };
    case 'element-frame':
      return { carries: { element: '' }, ...place, empty: true, away: AWAY[added] };
    default:
      return { carries: 'nothing', ...place, empty: true, away: AWAY.box };
  }
}

/**
 * What a box says that is a shape drawn point by point, where its points stand on a page: a closed one has a ground, and
 * an open one is a line. Nothing where there is no point.
 */
export function drawnSaid(
  runs: Runs,
  map: Pick<PageMap, 'left' | 'margins'>,
  page: { width: number },
): BoxSaid | null {
  const drawn = boxed(runs, LINE);
  if (!drawn) return null;
  const { rect, shape } = drawn;
  const said = { carries: 'nothing' as const, ...placeSaid(map, page, rect), empty: true, shape };
  return isOpen(shape)
    ? { ...said, away: AWAY.line, border: '@text', borderWidth: LINE }
    : { ...said, away: AWAY.shape, ground: SHAPE_GROUND };
}

const MM_PER_PT = 25.4 / 72;
const mm = (points: number) => String(Math.round(points * MM_PER_PT));

/** The size of what is drawn as it is shown while it is drawn, in whole millimetres: of a line its length. */
export function sizeWords({ rect, ends }: Drawn): string {
  if (ends) return t('pages-mm', { length: mm(longOf(ends)) });
  return t('pages-mm-both', { width: mm(rect.width), height: mm(rect.height) });
}
