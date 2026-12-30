/**
 * Where an image, a table or an equation goes that is put on the pages. Let go of over a box, or pasted while one is
 * selected, it goes into that: into one that has nothing in it, or waits for something, as what it contains; into one that
 * shows an image, in the place of that; into a text, beside the paragraph that it was let go of nearest to, or after the last
 * that stands in the box; and into the cell of a table so too. Pasted while something of a text is selected, as an image, it
 * goes after that. Where there is no such box it gets one of its own. Plain functions over the map of a page and
 * the project, tested on their own.
 *
 * In a text it stands between two paragraphs. One that goes on on the next page, or in the next column, has it before
 * itself, since after it would be there and not here. A caption stays with what it is of: near one, or near what has one,
 * it is beside all that belongs together.
 */

import * as Y from 'yjs';
import type { MapBox, MapThing, PageMap, Step } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade, sharedAt } from '$lib/project/model/spots';
import type { Rect } from '../drawn-boxes';
import { isOpen } from '../shapes/runs';
import { bounds } from '../snapping';
import { inside, inTable, pileAt, samePlace } from '../under';
import { heldBy, isPictureBox, type Way } from '../ways';

/** A text, or a cell of a table in one. */
type Holder = Y.XmlFragment | Y.XmlElement;

/** A place in the text of an element, or in a cell there: before what is so many from the start of that; and the line on the page that it is at. */
export interface Into {
  element: string;
  holder: Holder;
  index: number;
  line: Rect;
  /** Of a cell, how wide it is as a part of its text: how wide an image is said to be is of that. */
  share?: number;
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

/** Whether a thing on a page is something of a text of the writer's that another can stand beside: not a note, nor what is printed of itself. */
const isOfText = ({ kind, place, lines }: MapThing): boolean => {
  const [first] = place.steps;
  return (
    !!place.element &&
    kind !== 'note' &&
    !isMade(place.steps) &&
    (kind !== 'text' || !!lines?.some((line) => line.words.length)) &&
    (first === 'name' || (typeof first === 'object' && 'block' in first))
  );
};

/** How far a point is from a part of a page; nought within it. */
const away = ({ x, y }: Point, at: Rect) =>
  Math.hypot(
    Math.max(0, at.x - x, x - (at.x + at.width)),
    Math.max(0, at.y - y, y - (at.y + at.height)),
  );

/** Whether two stand over each other, as in one column. */
const inColumn = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width;

const CELLS = ['table_cell', 'table_header'];

/** What stands at a place in the text of an element: the text that holds it, or in a cell of a table that, and which part of it that is; a row or two texts beside each other are one. */
function standsAt(project: Project, element: string, steps: readonly Step[]) {
  const body = project.fragment(element, 'body');
  const node = body && sharedAt({ title: null, body }, { steps: [...steps] })?.node;
  if (!body || !node) return null;
  let part = node as Y.XmlElement | Y.XmlText;
  const isHolder = (one: unknown): one is Holder =>
    one === body || (one instanceof Y.XmlElement && CELLS.includes(one.nodeName));
  while (part.parent && !isHolder(part.parent)) part = part.parent as Y.XmlElement;
  const holder = part.parent;
  if (!isHolder(holder)) return null;
  return { holder, at: (holder.toArray() as unknown[]).indexOf(part) };
}

/** The table and the cell of it that a point of a page is in; the lines about that are of the table. */
function cellAt(box: MapBox, { x, y }: Point) {
  for (const table of box.things) {
    const cell = table.cells?.find((one) => inside([x, y], one));
    if (cell && table.place.element) return { table, cell };
  }
  return null;
}

/** What an image that is put beside a thing on a page goes in by: before it or after it, nearer to which it was let go of. */
function beside(
  project: Project,
  { map, next }: On,
  box: MapBox,
  thing: MapThing,
  among: readonly MapThing[],
  point?: Point,
): Into | null {
  const { element, steps } = thing.place;
  if (!element) return null;
  const lineAt = (room: Rect, y: number): Rect => ({ x: room.x, y, width: room.width, height: 0 });
  if (steps[0] === 'name') {
    const holder = project.fragment(element, 'body');
    return holder && { element, holder, index: 0, line: lineAt(thing, thing.y + thing.height) };
  }
  const there = standsAt(project, element, steps);
  if (!there) return null;
  const { holder, at } = there;
  // A list, or what stands beside another, is several things on the page.
  const isOf = (one: MapThing) => {
    if (one === thing) return true;
    const other =
      one.place.element === element ? standsAt(project, element, one.place.steps) : null;
    return other?.holder === holder && other.at === at;
  };
  const own = among.filter((one) => inColumn(one, thing) && isOf(one));
  const room = bounds(own);
  const with_ = project.belongsWith(holder, at);
  const isUnder = !point || point.y > room.y + room.height / 2;
  // What is the same on every page goes on on none.
  const after = box.same
    ? []
    : [...map.boxes.slice(map.boxes.indexOf(box) + 1), ...(next?.boxes ?? [])];
  const goesOn =
    after.some((other) =>
      other.things.some((one) => own.some(({ place }) => samePlace(one.place, place))),
    ) || among.slice(among.indexOf(own.at(-1)!) + 1).some(isOf);
  const isBefore = at < with_.at || (at === with_.at && !isUnder) || goesOn;
  const into = { element, holder, index: isBefore ? with_.from : with_.to };
  return { ...into, line: lineAt(room, isBefore ? room.y : room.y + room.height) };
}

const nearest = (things: readonly MapThing[], point?: Point) =>
  point
    ? things.reduce<MapThing | undefined>(
        (best, one) => (best && away(point, best) <= away(point, one) ? best : one),
        undefined,
      )
    : things.at(-1);

/** Where something goes into a cell of a table: by a point, or after the last that stands there. */
function placeInCell(
  project: Project,
  on: On,
  box: MapBox,
  { table, cell }: NonNullable<ReturnType<typeof cellAt>>,
  point?: Point,
): Into | null {
  const things = box.things.filter((one) => isOfText(one) && inTable(box, one)?.cell === cell);
  const by = nearest(things, point);
  const share = cell.width / box.width;
  const into = by && beside(project, on, box, by, things, point);
  if (into) return { ...into, share };
  // Nothing is written there.
  const { element, steps } = table.place;
  const there = standsAt(project, element!, [...steps, { cell: cell.at }, { block: 0 }]);
  const { x, y, width } = cell;
  return (
    there && { ...there, element: element!, index: 0, share, line: { x, y, width, height: 0 } }
  );
}

/**
 * Where something goes into the text that stands in a box, by a point of the page, or after the last of it there; at the
 * start of the text where the name of its element is nearest, or nothing is written in it. Nothing where there is no
 * text of the writer's.
 */
export function placeIn(
  project: Project,
  at: string,
  on: On,
  box: MapBox,
  point?: Point,
): Into | null {
  if (box.byLine) return null;
  const cell = point && cellAt(box, point);
  if (cell) return placeInCell(project, on, box, cell, point);
  // A table is one thing, and what is in it is of that.
  const things = box.things.filter((one) => isOfText(one) && !inTable(box, one));
  const by = nearest(things, point);
  return by ? beside(project, on, box, by, things, point) : firstIn(project, at, box);
}

/** The start of a text of which nothing stands in its box: of the element that it contains, or of a document in which nothing is written. */
function firstIn(project: Project, at: string, box: MapBox): Into | null {
  const element = box.carries === 'element' ? box.said : box.carries === 'text' ? at : undefined;
  const holder = element && project.fragment(element, 'body');
  if (!holder || box.things.length || !project.node(element)?.empty) return null;
  // The text of a document is that of all that stands under it, but for what is there for boxes.
  const under = element === at ? (project.tree().children.get(at) ?? []) : [];
  if (under.some((id) => !project.node(id)?.onlyInBoxes)) return null;
  return { element, holder, index: 0, line: { x: box.x, y: box.y, width: box.width, height: 0 } };
}

/** Where something goes that is pasted while something of a text is selected, by the way to it: into a cell, after what stands there; after an image, a table or an equation. Nothing of anything else. */
export function afterSelected(project: Project, on: On, way: Way): Goes | null {
  const box = on.map.boxes.filter((one) => one.name === way.box?.name)[way.box?.nth ?? 0];
  const held = heldBy(way);
  if (!box || !held || isPictureBox(box)) return null;
  const thing = box.things.find(
    (one) => one.kind === held.kind && samePlace(one.place, held.place),
  );
  if (!thing || !isOfText(thing) || thing.lines) return null;
  const cell = way.cell && thing.cells?.find(({ at }) => at.join() === way.cell!.join());
  const into = cell
    ? placeInCell(project, on, box, { table: thing, cell })
    : beside(project, on, box, thing, [thing]);
  return into && { box, into };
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
