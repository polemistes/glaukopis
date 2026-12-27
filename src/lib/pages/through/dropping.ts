/**
 * An element dragged onto the pages, from the list of documents at the left, or
 * from the text or its outline beside the pages: one that is in no other text on
 * them (`elementsOf` in `boxes/contained.ts`). Over a box that is there, that box
 * is to contain it; elsewhere on the page a box is drawn that contains it, as
 * wide as the column of text under the pointer and as high as what is in it, and
 * the text goes round it. Nothing is dragged out of a text on the pages. An image
 * is dragged into a box that waits for one, or has one: an element is made of it.
 * Plain functions over the map of a page and the project, tested on their own;
 * `through.svelte.ts` holds what goes on while it is dragged.
 */

import type { BoxSaid, MapBox, PageMap } from '$lib/api/pages';
import { sayDesignIn } from '$lib/document/designs';
import { FILES_DRAGGED } from '$lib/files/store.svelte';
import { PICTURE_ENDINGS, PICTURES_DRAGGED } from '$lib/files/pictures.svelte';
import { ELEMENTS_OF, elementsOf } from '$lib/projects/elements-of';
import type { ElementsPayload } from '$lib/projects/elements-of';
import type { Project } from '$lib/project/model/project.svelte';
import type { DragPayload } from '$lib/ui/drag.svelte';
import { withSame } from '../boxes/contained';
import { isOnly, sayOfBoxHere, type AsMade } from '../boxes/here';
import { pathFor, placeSaid, sayOfDrawn, drawnOf, type Rect } from '../drawn-boxes';
import { isOpen } from '../shapes/runs';
import { isPictureBox } from '../ways';
import { settingsSaid } from '../boxes/in-design';

/** So far the texts of the other boxes keep from a box that is drawn for what is dropped, in points. */
export const AWAY = 8;

/** Whether an element is one of the document, and not the document itself: only such is given to a box of its pages. */
export const ofDocument = (project: Project, at: string, id: string) =>
  id !== at && !!project.node(id) && project.pathTo(id).includes(at);

/**
 * The element that is dragged, where it is one that the pages of this
 * document take: of the elements dragged, the first. From the text and its
 * outline the project is had itself; from the list, by its id.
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
  } else if (payload.kind === ELEMENTS_OF) {
    const of = elementsOf(payload);
    if (of?.project === projectId) ids = of.ids;
  }
  const [id] = ids;
  return id && ofDocument(project, at, id) ? id : null;
}

/**
 * The image of the library that is dragged, by the hash of its file: the first
 * of those dragged that is one, from the files of the library or the pictures
 * of the project.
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

/**
 * Whether a box is one that an image can be given to: one that contains nothing, an image box or any other that is there
 * to be filled, or one that contains an image and nothing else.
 */
export const takesImage = (box: MapBox) =>
  !!box.waits ||
  (box.carries === 'nothing' && !box.byLine && !isOpen(box.shape)) ||
  isImageOfItsOwn(box);

/** Whether a box contains an element that is an image and nothing else: another can be given it. */
const isImageOfItsOwn = (box: MapBox) => box.carries === 'element' && isPictureBox(box);

const inside = ({ x, y, width, height }: Rect, px: number, py: number) =>
  px >= x && px <= x + width && py >= y && py <= y + height;

/** Whether a box is one that something can be given to: not the running text, nor one of those beside its lines. */
const givableBox = (box: MapBox) => box.carries !== 'text' && !box.byLine;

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
 * it, with what else is said of it for that. Whoever calls it makes the step of undo.
 */
export function giveToBox(
  project: Project,
  at: string,
  map: PageMap,
  box: MapBox,
  id: string,
  more: BoxSaid = {},
) {
  const said: BoxSaid = { carries: { element: id }, ...more };
  const drawn = drawnOf(project, box);
  if (drawn) {
    sayOfDrawn(project, at, drawn, said, map);
    return true;
  }
  if (!box.path) return false;
  const path = pathFor(box.path, map.design);
  const all = withSame(project, said, box) as Record<string, unknown>;
  sayDesignIn(project, at, settingsSaid(project, at, path, all, map.own));
  return true;
}

/**
 * The same of an element that is an image, dropped on a box of a design that comes on several pages, as the opening of
 * each article has one: it is for that page alone, as anything that is said of a box that is not taken.
 */
export function giveImage(
  project: Project,
  at: string,
  map: PageMap,
  box: MapBox,
  id: string,
  pages: AsMade,
) {
  if (box.drawn || map.own || isOnly(pages.pages, map)) return giveToBox(project, at, map, box, id);
  sayOfBoxHere(project, at, map, box, { carries: { element: id } }, pages);
  return true;
}
