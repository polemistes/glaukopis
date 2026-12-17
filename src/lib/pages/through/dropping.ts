/**
 * An element dragged onto the pages (the plan of the new typesetting, step
 * 19, sketches 18 and 20): from the list of documents at the left, from the
 * text or its outline beside the pages, or out of the text it stands in on
 * the pages themselves. Over a box that is there, that box is to contain it;
 * elsewhere on the page a box is drawn that contains it, as wide as the
 * column of text under the pointer and as high as what is in it, and the text
 * goes round it. Plain functions over the map of a page and the project,
 * tested on their own; `through.svelte.ts` holds what goes on while it is
 * dragged.
 *
 * A box contains an element that is there: nothing is written into a box, and
 * no element is made by drawing one.
 */

import type { BoxSaid, CarriesSaid, MapBox, PageMap } from '$lib/api/pages';
import { FILES_DRAGGED } from '$lib/files/store.svelte';
import { PICTURE_ENDINGS, PICTURES_DRAGGED } from '$lib/figures/pictures.svelte';
import { ELEMENTS_OF, elementsOf } from '$lib/home/elements-of';
import type { ElementsPayload } from '$lib/project/elements';
import type { Project } from '$lib/project/model/project.svelte';
import type { DragPayload } from '$lib/ui/drag.svelte';
import { pathFor, placeSaid, sayOfDrawn, drawnOf, type Rect } from '../drawn-boxes';
import { stepOf, type Way } from '../ways';

/** What an element is dragged as that is taken on the pages, out of the text it stands in: only the pages take it. */
export const OUT_OF_THE_TEXT = 'element-on-pages';

/** So far the texts of the other boxes keep from a box that is drawn for what is dropped, in points. */
export const AWAY = 8;

/** Whether an element is one of the document, and not the document itself: only such is given to a box of its pages. */
export const ofDocument = (project: Project, at: string, id: string) =>
  id !== at && !!project.node(id) && project.pathTo(id).includes(at);

/**
 * The element that is dragged, where it is one that the pages of this
 * document take: of the elements dragged, the first. From the text and its
 * outline the project is had itself; from the list and from the pages, by its
 * id.
 */
export function elementDragged(
  payload: DragPayload,
  project: Project,
  projectId: string,
  at: string,
): string | null {
  let ids: readonly string[] = [];
  if (payload.kind === 'elements') {
    const data = payload.data as Partial<ElementsPayload> | null;
    if (data?.project === project && Array.isArray(data.ids)) ids = data.ids;
  } else if (payload.kind === ELEMENTS_OF || payload.kind === OUT_OF_THE_TEXT) {
    const of = elementsOf({ ...payload, kind: ELEMENTS_OF });
    if (of?.project === projectId) ids = of.ids;
  }
  const [id] = ids;
  return id && ofDocument(project, at, id) ? id : null;
}

/**
 * The image of the library that is dragged, by the hash of its file: the
 * first of those dragged that is one, from the files of the library or the
 * pictures of the project (sketch 35). Only a box that waits for an image, or
 * has one of the design's own, takes it.
 */
export function imageDragged(
  payload: DragPayload,
  isImage: (hash: string) => boolean,
): string | null {
  if (payload.kind !== FILES_DRAGGED && payload.kind !== PICTURES_DRAGGED) return null;
  const hashes = Array.isArray(payload.data) ? (payload.data as unknown[]) : [];
  const hash = hashes.find((one): one is string => typeof one === 'string' && isImage(one));
  return hash ?? null;
}

/**
 * The image of this computer that is dragged in from outside Glaukopis, from
 * the desktop or a program of files, by its path: the first of the files that
 * is one. It is taken into the library as it fills a box.
 */
export function imageFileDragged(payload: DragPayload): string | null {
  if (payload.kind !== 'files' || !Array.isArray(payload.data)) return null;
  const isImage = (path: string) =>
    PICTURE_ENDINGS.includes(path.split('.').pop()?.toLowerCase() ?? '');
  const paths = payload.data as unknown[];
  return paths.find((path): path is string => typeof path === 'string' && isImage(path)) ?? null;
}

/** Whether a box is one that an image can be given to: one that waits for an image, or has one of the design's own. */
export const takesImage = (box: MapBox) => box.waits === 'image' || box.carries === 'image';

/**
 * The element that what is taken is, where it can be dragged out of the text:
 * an element that is taken by the path, or by its name on the page.
 */
export function elementTaken(way: Way | null): string | null {
  if (!way) return null;
  if (stepOf(way) === 'element') return way.element ?? null;
  const thing = way.thing;
  const isName =
    stepOf(way) === 'thing' && thing?.place.steps.length === 1 && thing.place.steps[0] === 'name';
  return isName ? (thing.place.element ?? null) : null;
}

const inside = ({ x, y, width, height }: Rect, px: number, py: number) =>
  px >= x && px <= x + width && py >= y && py <= y + height;

/** Whether a box is one that something can be given to: not the running text, nor one of those beside its lines. */
export const givableBox = (box: MapBox) => box.carries !== 'text' && !box.byLine;

/** The box in front under a point of a page that an element can be given to; nothing where there is none. */
export function boxUnder(map: PageMap, x: number, y: number): MapBox | null {
  for (let i = map.boxes.length - 1; i >= 0; i--) {
    const box = map.boxes[i];
    if (givableBox(box) && inside(box, x, y)) return box;
  }
  return null;
}

/**
 * Where the column of text under a point stands across the page: that of the
 * running text whose column is nearest, or else its box; or the room between
 * the margins, where the page has no running text.
 */
export function columnAt(
  map: PageMap,
  page: { width: number },
  x: number,
): { x: number; width: number } {
  const texts = map.boxes.filter((box) => box.carries === 'text' && !box.byLine);
  const columns = texts.flatMap((box): [number, number][] =>
    box.columns?.length ? box.columns : [[box.x, box.width]],
  );
  const off = ([at, width]: [number, number]) =>
    x < at ? at - x : x > at + width ? x - at - width : 0;
  const nearest = columns.reduce<[number, number] | null>(
    (best, one) => (!best || off(one) < off(best) ? one : best),
    null,
  );
  if (nearest) return { x: nearest[0], width: nearest[1] };
  const margins = map.margins;
  if (!margins) return { x: 0, width: page.width };
  const left = map.left ? margins.outer : margins.inner;
  const right = map.left ? margins.inner : margins.outer;
  return { x: left, width: Math.max(1, page.width - left - right) };
}

/** So high a box that is to be drawn is shown, before what is in it has said how high it is. */
export const SHOWN_HIGH = 60;

/**
 * Where a box for an element dropped at a point of a page stands: as wide as
 * the column there, its top at the point, and no higher than the page lets it
 * be. Shown so high before it is made.
 */
export function newBoxAt(
  map: PageMap,
  page: { width: number; height: number },
  x: number,
  y: number,
): Rect {
  const column = columnAt(map, page, x);
  const foot = page.height - (map.margins?.foot ?? 0);
  const top = Math.max(map.margins?.top ?? 0, Math.min(y, foot - SHOWN_HIGH));
  return { ...column, y: top, height: SHOWN_HIGH };
}

/**
 * The box that is drawn for an element dropped on a page where no box is: it
 * contains the element, stands where `newBoxAt` says, has no height said, so
 * that it is as high as what is in it, and the text goes round it.
 */
export function newBoxSaid(
  map: PageMap,
  page: { width: number },
  place: Rect,
  id: string,
): BoxSaid {
  const { height: _, ...across } = placeSaid(map, page, place);
  return { carries: { element: id }, ...across, away: AWAY };
}

/**
 * Has a box that is there, and is not the one that is taken, contain an
 * element: one that was drawn on its page says so of itself; one of the
 * design, for all pages that are made as this one, where the document says
 * it. Whoever calls it makes the step of undo.
 */
export function giveToBox(project: Project, at: string, map: PageMap, box: MapBox, id: string) {
  return giveBox(project, at, map, box, { element: id });
}

/** The same with anything a box may carry: an image of the design's own. */
export function giveBox(
  project: Project,
  at: string,
  map: PageMap,
  box: MapBox,
  carries: CarriesSaid,
) {
  const drawn = drawnOf(project, box);
  if (drawn) {
    sayOfDrawn(project, at, drawn, { carries }, map);
    return true;
  }
  if (!box.path) return false;
  project.sayDesign(at, { [`${pathFor(box.path, map.design)}/carries`]: carries });
  return true;
}
