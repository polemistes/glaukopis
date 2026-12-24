/**
 * What is added to a page by drawing it: a box, a picture, a line or a
 * shape. Plain functions, tested on their own: where what is drawn between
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
 * - A **line** is a box with a line at one side, as high as the line where it
 *   lies and as wide where it stands upright: so the box is where the line
 *   is, can be taken where it is seen, and keeps the weight of its line when
 *   it is dragged larger.
 * - A **picture** is a box that names a figure of the document, which is put
 *   into the text first (`picture.ts`).
 * - An **image box** and a **frame** for an element are boxes that wait for
 *   one: a dashed frame in the window, to drag one into, which prints nothing.
 */

import type { BoxSaid, PageMap } from '$lib/api/pages';
import { t } from '$lib/i18n';
import { placeSaid, type Rect } from '../drawn-boxes';
import { held, type Edges } from '../snapping';

export type Added = 'box' | 'picture' | 'line' | 'shape' | 'image-frame' | 'element-frame';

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

/** What comes of drawing: where it stands, which edges it holds on to, and of a line whether it stands upright. */
export interface Drawn {
  rect: Rect;
  /** The edges that its sides hold on to, those upright by how far from the left and those lying by how far down. */
  held: Edges;
  upright?: boolean;
}

interface Size {
  width: number;
  height: number;
}

const within = (n: number, least: number, most: number) => Math.min(most, Math.max(least, n));

/** A point brought onto its page. */
export const onPage = (p: At, page: Size): At => ({
  x: within(p.x, 0, page.width),
  y: within(p.y, 0, page.height),
});

/** Of some edges those that a length stands at. */
const at = (all: readonly number[], ...lengths: number[]) =>
  all.filter((edge) => lengths.some((n) => Math.abs(edge - n) < 0.005));

/**
 * Where a corner comes of what has a form, so many times as high as it is wide, drawn from one corner towards a point:
 * as far as the point is the one way or the other, whichever makes it larger, and no farther than its page goes. The
 * side by which it is made larger is brought to an edge near it.
 */
function formed(from: At, to: At, form: number, edges: Edges, near: number, page: Size): At {
  const [right, down] = [to.x >= from.x ? 1 : -1, to.y >= from.y ? 1 : -1];
  const wide = Math.abs(to.x - from.x) >= Math.abs(to.y - from.y) / form;
  const width = wide
    ? Math.abs(held(to.x, edges.xs, near) - from.x)
    : Math.abs(held(to.y, edges.ys, near) - from.y) / form;
  const room = {
    x: right > 0 ? page.width - from.x : from.x,
    y: down > 0 ? page.height - from.y : from.y,
  };
  const w = Math.min(width, room.x, room.y / form);
  return { x: from.x + right * w, y: from.y + down * w * form };
}

/**
 * What is drawn from one point to another: a box from corner to corner, or
 * a line along the way the pointer went the farther, lying or upright; each
 * side brought to an edge no farther than `near` points from it. What has a
 * `form` is so many times as high as it is wide.
 */
export function drawnBetween(
  added: Added,
  from: At,
  to: At,
  edges: Edges,
  near: number,
  page: Size,
  form?: number | null,
): Drawn {
  const [a, b] = [onPage(from, page), onPage(to, page)];
  if (added === 'line') {
    const upright = Math.abs(b.y - a.y) > Math.abs(b.x - a.x);
    if (upright) {
      const x = held(a.x, edges.xs, near);
      const [y0, y1] = [held(a.y, edges.ys, near), held(b.y, edges.ys, near)];
      const rect = { x, y: Math.min(y0, y1), width: LINE, height: Math.abs(y1 - y0) };
      return { rect, held: { xs: at(edges.xs, x), ys: at(edges.ys, y0, y1) }, upright };
    }
    const y = held(a.y, edges.ys, near);
    const [x0, x1] = [held(a.x, edges.xs, near), held(b.x, edges.xs, near)];
    const rect = { x: Math.min(x0, x1), y, width: Math.abs(x1 - x0), height: LINE };
    return { rect, held: { xs: at(edges.xs, x0, x1), ys: at(edges.ys, y) }, upright };
  }
  const [x0, y0] = [held(a.x, edges.xs, near), held(a.y, edges.ys, near)];
  const { x: x1, y: y1 } = form
    ? formed({ x: x0, y: y0 }, b, form, edges, near, page)
    : { x: held(b.x, edges.xs, near), y: held(b.y, edges.ys, near) };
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
export const isDrawn = ({ rect, upright }: Drawn) =>
  upright === undefined
    ? rect.width >= LEAST && rect.height >= LEAST
    : (upright ? rect.height : rect.width) >= LEAST;

/** What a box of a kind says, drawn where `rect` is on a page, with what it carries where it carries something. */
export function saidOf(
  added: Added,
  { rect, upright }: Pick<Drawn, 'rect' | 'upright'>,
  map: Pick<PageMap, 'left' | 'margins'>,
  page: { width: number },
  figure?: string,
): BoxSaid {
  const place = placeSaid(map, page, rect);
  switch (added) {
    // It is as high as it comes to at its width.
    case 'picture': {
      const { height: _, ...wide } = place;
      return { carries: figure ? { figure } : 'nothing', ...wide, away: AWAY.picture };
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
      return {
        carries: 'nothing',
        ...place,
        empty: true,
        away: AWAY.line,
        border: '@text',
        borderWidth: LINE,
        borderSides: upright ? 'start' : 'top',
      };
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

const MM_PER_PT = 25.4 / 72;
const mm = (points: number) => String(Math.round(points * MM_PER_PT));

/** The size of what is drawn as it is shown while it is drawn, in whole millimetres: of a line its length. */
export function sizeWords({ rect, upright }: Drawn): string {
  if (upright !== undefined)
    return t('pages-mm', { length: mm(upright ? rect.height : rect.width) });
  return t('pages-mm-both', { width: mm(rect.width), height: mm(rect.height) });
}
