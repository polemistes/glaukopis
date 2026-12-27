/**
 * How near text may come: how a text goes about a picture in it, or about a
 * box, and how far it keeps; and the dashed line on the page, which is how near
 * it may come, by whose edges that is dragged (`Edge` of `dragging.ts`). Plain
 * functions, tested on their own.
 *
 * Of a picture in the text these are settings of its style, `around`
 * (`none`, `square`, `shape`) and `away`. Of a box the texts of the boxes
 * behind it give room for it where it says `away`, and then go round it as
 * `around` says; where it says no `away`, it is printed over them. The texts
 * in front of it (`order`) are printed over it, whatever it says.
 */

import type { BoxSaid, MapBox, PageMap } from '$lib/api/pages';
import { atEnd, type Rect } from '../drawn-boxes';
import type { Edge } from '../dragging';

/**
 * How text goes about something: round its own shape, round a square, above
 * and below it only; or, of a box, printed over it, or hidden by it.
 */
export type Going = 'shape' | 'square' | 'none' | 'over' | 'under';

/** How the text goes about a picture in it, as its style says. */
export const goingOfPicture = (look: Readonly<Record<string, unknown>>): Going =>
  look.around === 'none' || look.around === 'square' ? look.around : 'shape';

const overlap = (a: Rect, b: Rect) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Whether a box carries a text that runs, which other boxes may be printed over or hide. */
const runs = (box: MapBox) => box.carries === 'text' || box.carries === 'element';

/**
 * How text goes about a box, as it says and as the boxes lie on its page: the
 * text of a box that it reaches is printed over it where that is in front of
 * it; and where it is in front itself, that goes round it, or is hidden by it
 * where it says no `away`. One that reaches no text is as it would be to those of its page.
 */
export function goingOfBox(
  look: Readonly<Record<string, unknown>>,
  map: Pick<PageMap, 'boxes'>,
  name: string,
): Going {
  const pushes = typeof look.away === 'number';
  const at = map.boxes.findIndex((box) => box.name === name);
  const me = map.boxes[at];
  if (!me) return pushes ? goingOfPicture(look) : 'over';
  // The map has what is in front last.
  const texts = map.boxes.filter((box, n) => n !== at && runs(box));
  const reached = texts.filter((box) => overlap(box, me));
  const behind = reached.filter((box) => map.boxes.indexOf(box) < at);
  if (pushes && (behind.length || !reached.length)) return goingOfPicture(look);
  // Where it reaches none, by what it would be to any that it is moved to.
  const those = reached.length ? reached : texts;
  return those.length && those.every((box) => map.boxes.indexOf(box) < at) ? 'under' : 'over';
}

/** Whether what is drawn about a thing is cut to its own shape, which a square is not: a picture, or a box of another shape. */
export const isShaped = (look: Readonly<Record<string, unknown>>, picture: boolean) =>
  picture || (!!look.shape && look.shape !== 'square');

/** As far as other texts keep from a box that is said to have them go round it, where it said nothing before. */
const AWAY_OF_BOX = 6;

/**
 * What a box says, where the text is to go about it so: round it, as far as
 * it keeps now or else a little, and in front of the others where it lies behind the texts it reaches; over it or
 * under it, of which no text keeps any distance from it, and which lies behind all others of its page, or in front of
 * them.
 */
export function saidOfBox(
  going: Going,
  look: Readonly<Record<string, unknown>>,
  map: Pick<PageMap, 'boxes'>,
  name: string,
): BoxSaid {
  if (going === 'over' || going === 'under')
    return { away: null, order: atEnd(map, name, going === 'under') };
  const away = typeof look.away === 'number' ? look.away : AWAY_OF_BOX;
  const isBehind = goingOfBox({ ...look, away }, map, name) === 'over';
  return { away, around: going, ...(isBehind ? { order: atEnd(map, name, true) } : {}) };
}

/**
 * Where text keeps away from something: so far about where it stands. Round
 * where it is round and the text goes along its shape; else a square, which
 * of what has text above and below it only is its top and its foot.
 */
export interface AwayLine {
  rect: Rect;
  round: boolean;
}

export function awayLine(
  area: Rect,
  away: number,
  going: Going,
  look: Readonly<Record<string, unknown>>,
): AwayLine | null {
  if (going === 'over' || going === 'under') return null;
  const rect = {
    x: area.x - away,
    y: area.y - away,
    width: area.width + 2 * away,
    height: area.height + 2 * away,
  };
  return { rect, round: going === 'shape' && look.shape === 'round' };
}

/**
 * The edges of the line by which it is dragged, each turning how far the text
 * keeps (`dial`): out from where it stands is farther. Of what has text above
 * and below it alone, its top and its foot.
 */
export function awayEdges(line: AwayLine, going: Going, dial: string, most: number): Edge[] {
  const { x, y, width, height } = line.rect;
  const upright = { from: y, to: y + height };
  const lying = { from: x, to: x + width };
  const all: Edge[] = [
    { dial, side: 'top', at: y, ...lying, by: -1, most },
    { dial, side: 'foot', at: y + height, ...lying, by: 1, most },
    { dial, side: 'left', at: x, ...upright, by: -1, most },
    { dial, side: 'right', at: x + width, ...upright, by: 1, most },
  ];
  return going === 'none' ? all.slice(0, 2) : all;
}
