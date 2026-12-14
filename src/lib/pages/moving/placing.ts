/**
 * A thing placed fixed (the plan of the new typesetting, step 19, sketch 9):
 * a picture in the text, a table or a formula, taken and dragged, has a
 * place of its own on the page from then on. It becomes a box that was drawn
 * there and names it by the id of its block (`{ figure: id }`), as large as
 * it was, kept by the element it was written in (`drawBox` with its home in
 * `drawn-boxes.ts`): so it keeps its place on the page and goes with its text
 * if that comes to another page. Letting the box go puts it back in its text.
 * Plain functions over the project and the map of a page, tested on their
 * own.
 */

import * as Y from 'yjs';
import type { BoxSaid, MapBox, MapThing, PageMap, TextPlace } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { sharedAt } from '$lib/project/model/spots';
import { namedBy, placeSaid, type Home, type Rect } from '../drawn-boxes';
import { stepOf, type There, type Way } from '../ways';

/** What can be placed: a picture, a table or a formula of the writer's, by the id that a box names it by. */
export interface Placeable {
  id: string;
  /** Where it was written, which the box goes with. */
  home: Home;
  kind: 'picture' | 'table' | 'formula';
}

/** The place of what is taken where it is a picture, a table or a formula. */
function heldThing(way: Way): (TextPlace & { kind: Placeable['kind'] }) | null {
  const step = stepOf(way);
  if (step === 'table' && way.table) return { ...way.table.place, kind: 'table' };
  const kind = way.thing?.kind;
  if (step !== 'thing' || (kind !== 'picture' && kind !== 'formula')) return null;
  return { ...way.thing!.place, kind };
}

/** Whether a box has its place of its own already: it names one picture, table or formula. */
const isPlaced = (box: MapBox | undefined) => box?.carries === 'figure';

/**
 * What is taken, where it can be placed: one that stands by itself in a text,
 * not in a cell of a table nor beside another in a row, and is not in a box of
 * its own already. Nothing of what has no id.
 */
export function placeableOf(project: Project, way: Way, there?: There): Placeable | null {
  const held = heldThing(way);
  if (!held?.element || isPlaced(there?.box)) return null;
  const [step] = held.steps;
  if (held.steps.length !== 1 || typeof step !== 'object' || !('block' in step)) return null;
  const parts = {
    title: project.fragment(held.element, 'title'),
    body: project.fragment(held.element, 'body'),
  };
  const node = sharedAt(parts, held)?.node;
  const id = node instanceof Y.XmlElement ? node.getAttribute('id') : undefined;
  if (typeof id !== 'string' || !id) return null;
  return { id, home: { element: held.element, steps: held.steps }, kind: held.kind };
}

/** Whether a thing on a page is what is said of another, its caption: the way to it is that and one step more. */
const isCaptionOf = (thing: MapThing, of: TextPlace) =>
  thing.place.element === of.element &&
  thing.place.steps.length === of.steps.length + 1 &&
  thing.place.steps.at(-1) === 'caption' &&
  JSON.stringify(thing.place.steps.slice(0, -1)) === JSON.stringify(of.steps);

/** The least part of a page that has all of some things in it. */
export function bounds(all: readonly Rect[]): Rect {
  const [left, top] = [Math.min(...all.map((a) => a.x)), Math.min(...all.map((a) => a.y))];
  const right = Math.max(...all.map((a) => a.x + a.width));
  const foot = Math.max(...all.map((a) => a.y + a.height));
  return { x: left, y: top, width: right - left, height: foot - top };
}

/** Where a thing stands on a page with what is said of it there, which goes with it. */
export const areaWithCaption = (box: MapBox, thing: MapThing): Rect =>
  bounds([thing, ...box.things.filter((one) => isCaptionOf(one, thing.place))]);

/** So far other texts keep from a thing that is placed, where nothing else is said: as far as a picture's own text keeps (`Standing` in `figure.rs`). */
export const AWAY = 12;

/**
 * The box that a thing placed is, where it is let go: as wide as it was, and
 * as high as what is in it; and the texts of other boxes give it room, as far
 * as they kept from it where it stood, where that is said.
 */
export function placedSaid(
  map: Pick<PageMap, 'left' | 'margins'>,
  page: { width: number },
  rect: Rect,
  placed: Placeable,
  away?: unknown,
): BoxSaid {
  const { height: _height, ...place } = placeSaid(map, page, rect);
  return {
    carries: { figure: placed.id },
    ...place,
    away: typeof away === 'number' && away > 0 ? away : AWAY,
  };
}

/** Whether a box that was drawn is a thing placed: it names a picture, a table or a formula. */
export const isPlacedSaid = (said: Record<string, unknown> | undefined): boolean => {
  const carries = said?.carries;
  return !!namedBy(carries) && typeof carries === 'object' && !!carries && 'figure' in carries;
};

/** Where on its page a box stands, in a word: what it is nearest to of the top of the text, its middle and its foot. */
export function standsAt(
  map: Pick<PageMap, 'margins'>,
  page: { height: number },
  { y, height }: Rect,
): 'top' | 'middle' | 'foot' {
  const { top, foot } = map.margins ?? { top: 0, foot: 0 };
  const [upper, lower] = [top, page.height - foot];
  const far = {
    top: Math.abs(y - upper),
    middle: Math.abs(y + height / 2 - (upper + lower) / 2),
    foot: Math.abs(lower - (y + height)),
  };
  return (['top', 'middle', 'foot'] as const).reduce((best, one) =>
    far[one] < far[best] ? one : best,
  );
}
