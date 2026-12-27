/**
 * A thing placed fixed: a picture in the text, a table or a formula, taken and
 * dragged, has a place of its own on the page from then on. It becomes a box
 * that was drawn there and names it by the id of its block (`{ figure: id }`),
 * as large as it was, kept by the element it was written in (`drawBox` with its
 * home in `drawn-boxes.ts`): so it keeps its place on the page and goes with
 * its text if that comes to another page. Letting the box go puts it back in
 * its text. Plain functions over the project and the map of a page, tested on
 * their own.
 */

import * as Y from 'yjs';
import type { BoxSaid, MapBox, MapThing, PageMap, TextPlace } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { sameWay, sharedAt } from '$lib/project/model/spots';
import { namedBy, placeSaid, type Home, type Rect } from '../drawn-boxes';
import { bounds } from '../snapping';
import { isPictureBox, stepOf, type There, type Way } from '../ways';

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

/** Whether what a box holds has a place of its own already: it names one picture, table or formula, or has nothing in it but an image. */
const isPlaced = (box: MapBox | undefined) => box?.carries === 'figure' || isPictureBox(box);

/** Whether a way leads to what the pages have out of its text where a box names it (`box_of` in the engine): also out of a cell, or from beside others, but not out of one of two texts beside each other. */
const canGo = ({ steps }: TextPlace) =>
  steps.every(
    (step) => typeof step === 'object' && ('block' in step || 'of' in step || 'cell' in step),
  );

/**
 * What is taken, where it can be placed: one in a text, by itself, beside
 * others in a row or in a cell of a table, that is not in a box of its own
 * already. Nothing of what has no id.
 */
export function placeableOf(project: Project, way: Way, there?: There): Placeable | null {
  const held = heldThing(way);
  if (!held?.element || isPlaced(there?.box) || !canGo(held)) return null;
  const parts = {
    title: project.fragment(held.element, 'title'),
    body: project.fragment(held.element, 'body'),
  };
  const node = sharedAt(parts, held)?.node;
  const id = node instanceof Y.XmlElement ? node.getAttribute('id') : undefined;
  if (typeof id !== 'string' || !id) return null;
  return { id, home: { element: held.element, steps: held.steps }, kind: held.kind };
}

/** Where a thing stands on a page with its captions there, which go with it: they are texts of their own beside it. */
export function areaWithCaptions(project: Project, box: MapBox, thing: MapThing): Rect {
  const { element, steps } = thing.place;
  const captions = element ? project.captionsAt(element, steps) : [];
  return bounds([
    thing,
    ...box.things.filter(
      ({ place }) =>
        place.element === element && captions.some((caption) => sameWay(caption, place.steps)),
    ),
  ]);
}

/** So far other texts keep from a thing that is placed, where nothing else is said: as far as a picture's own text keeps (`Standing` in `crates/pages/src/read/standing.rs`). */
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
