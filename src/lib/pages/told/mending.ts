/**
 * What the ways that mend what is told of a page say (step 20 of the
 * typesetting anew, sketches 9 and 22), worked out of the map of the page:
 * what a box that goes on from a full one contains, how much smaller its text
 * may be made, and where a picture placed by hand comes to stand. Plain
 * functions, tested on their own; `telling.svelte.ts` does them.
 */

import type { BoxSaid, CarriesSaid, MapBox, PageMap, TextPlace } from '$lib/api/pages';
import type { Adjustment } from '$lib/project/model/changing/designs';
import { placedPicture } from './troubles';

/** What a box contains, as a box that is drawn is said to: so a box drawn with it goes on where that has no room. */
export function carriesOf(box: MapBox): CarriesSaid | null {
  const said = box.said ?? '';
  switch (box.carries) {
    case 'element':
      return said ? { element: said } : null;
    case 'figure':
      return said ? { figure: said } : null;
    case 'part':
      return said ? { part: said } : null;
    case 'text':
    case 'beside':
    case 'notes':
      return box.carries;
    default:
      return null;
  }
}

/** The least a text is made, of what it is said to be (`shrink` of a box, as the bar has it). */
const LEAST = 0.2;

/**
 * How small the text of a full box may be made for all of it to have room:
 * where `seen` lines of it stand there and `over` more are left over, about
 * the root of the part that has room, since both the lines and their length
 * are made smaller, and a little less than that.
 */
export function shrinkFor(seen: number, over: number): number {
  const all = seen + over;
  if (all <= 0 || seen <= 0) return LEAST;
  const by = Math.sqrt(seen / all) * 0.92;
  return Math.max(LEAST, Math.floor(by * 20) / 20);
}

/** How many lines of a box stand within it on its page. */
export function linesIn(box: MapBox): number {
  const foot = box.y + box.height + 0.5;
  const lines = box.things.flatMap((thing) => thing.lines ?? []);
  return lines.filter((line) => line.y + line.height <= foot).length;
}

const round = (points: number) => Math.round(points * 100) / 100;

/**
 * What is said of a picture placed by hand on a page so that the page has
 * `room` more points over it: it stands so much lower, or is made smaller with
 * its foot where it is. Its place is said from the top margin, as it was
 * placed (`placedSaid`); nothing where there is no such picture.
 */
export function pictureSaid(
  map: PageMap,
  room: number,
  way: 'picture-lower' | 'picture-smaller',
): { box: string; said: BoxSaid } | null {
  const placed = placedPicture(map);
  if (!placed) return null;
  const { box, picture } = placed;
  const top = round(box.y + room - (map.margins?.top ?? 0));
  if (way === 'picture-lower') return { box: box.name, said: { top } };
  const by = Math.max(0, picture.height - room) / picture.height;
  return {
    box: box.name,
    said: { top, width: round(box.width * by), height: round(box.height - room) },
  };
}

/** What has a paragraph, or the name of an element, begin the next page: it is said of it alone. */
export function toTheNext(place: TextPlace): { element: string; adjustment: Adjustment } | null {
  if (!place.element) return null;
  return {
    element: place.element,
    adjustment: { on: 'paragraph', from: { steps: place.steps, at: 0 }, said: { begins: 'page' } },
  };
}
