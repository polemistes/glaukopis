/**
 * Where an image, a table or an equation goes that is put on the pages. Let go of over a box, or pasted while one is
 * selected, it goes into that: into one that has nothing in it, or waits for something, as what it contains; into one that
 * shows an image, in the place of that; into a text, beside the paragraph that it was let go of nearest to, or after the last
 * that stands in the box. Where there is no such box it gets one of its own. Plain functions over the map of a page and
 * the project, tested on their own.
 *
 * In a text it stands between two paragraphs. One that goes on on the next page, or in the next column, has it before
 * itself, since after it would be there and not here. A caption stays with what it is of: near one, or near what has one,
 * it is beside all that belongs together.
 */

import * as Y from 'yjs';
import type { MapBox, MapThing, PageMap, Step } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade, shared, texts } from '$lib/project/model/spots';
import type { Rect } from '../drawn-boxes';
import { isOpen } from '../shapes/runs';
import { bounds } from '../snapping';
import { pileAt, samePlace } from '../under';
import { isPictureBox } from '../ways';

/** A place in the text of an element: before the block of it that is so many from its start; and the line on the page that it is at. */
export interface Into {
  element: string;
  index: number;
  line: Rect;
}

/** A page, and the one after it, where what stands on this goes on. */
export interface On {
  map: PageMap;
  next: PageMap | null;
}

/** A box that something goes into: a place in the text that stands there; or, where that is not said, the box itself. */
export interface Goes {
  box: MapBox;
  into?: Into;
}

type Point = { x: number; y: number };

/** The block of the text of its element that a thing on a page is of, or in; nothing of what the writer did not write, and of a note. */
function blockAt({ kind, place, lines }: MapThing): Step | null {
  const [first] = place.steps;
  if (!place.element || kind === 'note' || isMade(place.steps)) return null;
  if (kind === 'text' && !lines?.some((line) => line.words.length)) return null;
  return first === 'name' || (typeof first === 'object' && 'block' in first) ? first : null;
}

/** How far a point is from a part of a page; nought within it. */
const away = ({ x, y }: Point, at: Rect) =>
  Math.hypot(
    Math.max(0, at.x - x, x - (at.x + at.width)),
    Math.max(0, at.y - y, y - (at.y + at.height)),
  );

/** So many blocks from the start of a text that is which a place on a page begins in; nothing where it is not there. */
function indexOf(body: Y.XmlFragment, block: Step): number {
  for (const one of texts(shared, body)) {
    if (JSON.stringify(one.steps[0]) !== JSON.stringify(block)) continue;
    // What stands in a row or beside another is in a block of the text itself.
    let node = one.node as Y.XmlElement | Y.XmlFragment | Y.XmlText;
    while (node.parent && node.parent !== body) node = node.parent as Y.XmlElement;
    return node.parent === body ? body.toArray().indexOf(node as Y.XmlElement) : -1;
  }
  return -1;
}

/** Whether two stand over each other, as in one column. */
const inColumn = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width;

/**
 * Where something goes into the text that stands in a box, by a point of the page, or after the last of it there; at the
 * start of the text where the name of its element is nearest, or nothing is written in it. Nothing where there is no
 * text of the writer's.
 */
export function placeIn(
  project: Project,
  at: string,
  { map, next }: On,
  box: MapBox,
  point?: Point,
): Into | null {
  if (box.byLine) return null;
  const things = box.things.filter((one) => blockAt(one));
  const nearest = point
    ? things.reduce<MapThing | undefined>(
        (best, one) => (best && away(point, best) <= away(point, one) ? best : one),
        undefined,
      )
    : things.at(-1);
  if (!nearest) return firstIn(project, at, box);
  const { element } = nearest.place;
  const block = blockAt(nearest)!;
  const body = project.fragment(element!, 'body');
  if (!body) return null;
  const isOf = (one: MapThing) =>
    one.place.element === element && JSON.stringify(blockAt(one)) === JSON.stringify(block);
  const own = things.filter((one) => isOf(one) && inColumn(one, nearest));
  const room = bounds(own);
  const lineAt = (y: number): Rect => ({ x: room.x, y, width: room.width, height: 0 });
  if (block === 'name') return { element: element!, index: 0, line: lineAt(room.y + room.height) };
  const index = indexOf(body, block);
  if (index < 0) return null;
  const { from, to, at: of } = project.belongsWith(element!, index);
  const isUnder = !point || point.y > room.y + room.height / 2;
  // What is the same on every page goes on on none.
  const after = box.same
    ? []
    : [...map.boxes.slice(map.boxes.indexOf(box) + 1), ...(next?.boxes ?? [])];
  const goesOn =
    after.some((other) =>
      other.things.some((one) => own.some(({ place }) => samePlace(one.place, place))),
    ) || things.slice(things.indexOf(own.at(-1)!) + 1).some(isOf);
  const isBefore = index < of || (index === of && !isUnder) || goesOn;
  return isBefore
    ? { element: element!, index: from, line: lineAt(room.y) }
    : { element: element!, index: to, line: lineAt(room.y + room.height) };
}

/** The start of a text of which nothing stands in its box: of the element that it contains, or of a document in which nothing is written. */
function firstIn(project: Project, at: string, box: MapBox): Into | null {
  const element = box.carries === 'element' ? box.said : box.carries === 'text' ? at : undefined;
  if (!element || box.things.length || !project.node(element)?.empty) return null;
  // The text of a document is that of all that stands under it, but for what is there for boxes.
  const under = element === at ? (project.tree().children.get(at) ?? []) : [];
  if (under.some((id) => id !== project.boxesOf(at))) return null;
  return { element, index: 0, line: { x: box.x, y: box.y, width: box.width, height: 0 } };
}

/** Whether a box is one that an image can be put in, or in the place of what it has: one that contains nothing, one that waits, or one that shows an image. */
export const takesImage = (box: MapBox) =>
  !!box.waits ||
  (box.carries === 'nothing' && !box.byLine && !isOpen(box.shape)) ||
  isPictureBox(box);

/** Where an image goes into a box, by a point of the page or, where none is given, after what stands in it; nothing where it cannot. */
export function goesInto(
  project: Project,
  at: string,
  on: On,
  box: MapBox,
  point?: Point,
): Goes | null {
  if (takesImage(box)) return { box };
  const into = placeIn(project, at, on, box, point);
  return into && { box, into };
}

/** The same of what is in front at a point of the page and can have it; nothing beside all such. */
export function goesAt(project: Project, at: string, on: On, point: Point): Goes | null {
  for (const { box } of pileAt(on.map, point.x, point.y)) {
    const goes = goesInto(project, at, on, box, point);
    if (goes) return goes;
  }
  return null;
}
