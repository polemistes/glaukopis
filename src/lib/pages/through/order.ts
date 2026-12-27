/**
 * The boxes that a text runs through, numbered in the order it runs: through
 * the pages in their order, and on a page through its boxes in the order that
 * each says (`textOrder`), or else in that in which they are drawn. Another
 * order is said by hand by pressing the boxes in it: since a text cannot run
 * backwards through the pages, that is an order of the boxes on each page, and
 * a box on a later page than the one before is where the next page begins.
 * Plain functions, tested on their own.
 */

import type { MapBox, PageMap } from '$lib/api/pages';
import { sayDesignIn } from '$lib/document/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { pagesSaid } from '../boxes/in-design';
import { drawnBy, sayOfDrawn, type Rect } from '../drawn-boxes';
import { keptOf, saidForAll, type Kept } from './all-boxes';

/** A box of a text where it stands on its page, with its number in the order the text runs. */
export interface Numbered extends Kept, Rect {
  number: number;
}

/** A box told from the others: by its page and its name there. */
export const boxKey = ({ page, name }: Pick<Kept, 'page' | 'name'>) => `${page} ${name}`;

/** The boxes of a page that its running text goes through. */
export const runningOn = (map: PageMap): MapBox[] =>
  map.boxes.filter((box) => box.carries === 'text' && !box.byLine);

/**
 * The boxes of the running text on a page, numbered in the order it goes
 * through them: by where each says it comes (`textOrder`, else `order`, as
 * all that can be said of it tells), and as the map has them, in the order in
 * which they are drawn, where that is alike or nothing is said.
 */
export function runningNumbered(
  map: PageMap,
  told: readonly (Record<string, unknown> | null | undefined)[],
): Numbered[] {
  const boxes = runningOn(map);
  const comes = (i: number) => {
    const look = told[i] ?? {};
    const said = look.textOrder ?? look.order;
    return typeof said === 'number' ? said : 0;
  };
  return boxes
    .map((box, i) => ({ box, i, comes: comes(i) }))
    .sort((a, b) => a.comes - b.comes || a.i - b.i)
    .map(({ box }, i) => ({ ...keptOf(map, box), ...placeOf(box), number: i + 1 }));
}

const placeOf = ({ x, y, width, height }: Rect): Rect => ({ x, y, width, height });

/** Whether a box can be pressed next: on the page of the last that was pressed, or on a later one. */
export const pressable = (pressed: readonly Pick<Kept, 'page'>[], box: Pick<Kept, 'page'>) =>
  !pressed.length || box.page >= pressed[pressed.length - 1].page;

/**
 * Presses a box in the order that is being said: it comes next where it can;
 * one that was pressed is taken out again, with those pressed after it, which
 * are then pressed anew.
 */
export function press<T extends Pick<Kept, 'page' | 'name'>>(
  pressed: readonly T[],
  box: T,
): readonly T[] {
  const at = pressed.findIndex((one) => boxKey(one) === boxKey(box));
  if (at >= 0) return pressed.slice(0, at);
  return pressable(pressed, box) ? [...pressed, box] : pressed;
}

/**
 * The numbers that the boxes are shown with while their order is said: those
 * pressed as they were, and those not yet pressed none.
 */
export function shownNumbers<T extends Pick<Kept, 'page' | 'name'>>(
  boxes: readonly T[],
  pressed: readonly Pick<Kept, 'page' | 'name'>[],
): (number | null)[] {
  const keys = pressed.map(boxKey);
  return boxes.map((box) => {
    const at = keys.indexOf(boxKey(box));
    return at < 0 ? null : at + 1;
  });
}

/**
 * Where each box comes on its page by the order that was pressed: on each
 * page where boxes were pressed, those in the order they were, and after them
 * the others there as they came; nothing of a page where none was pressed.
 */
export function orderSaid(
  boxes: readonly Kept[],
  pressed: readonly Pick<Kept, 'page' | 'name'>[],
): Map<string, number> {
  const out = new Map<string, number>();
  const pages = [...new Set(pressed.map((box) => box.page))];
  for (const page of pages) {
    const first = pressed.filter((box) => box.page === page).map(boxKey);
    const rest = boxes
      .filter((box) => box.page === page && !first.includes(boxKey(box)))
      .map(boxKey);
    [...first, ...rest].forEach((key, i) => out.set(key, i + 1));
  }
  return out;
}

/**
 * Says where each box comes on its page, where it is kept: of one that was
 * drawn in the adjustment that it is, of one of the design by its path in the
 * document. With nothing, what was said of it is said no more, and the text
 * runs through them in the order of the pages and in which they are drawn. A
 * box of a design is one for all pages that have it: what is said of it last
 * holds. Whoever calls it makes the step of undo.
 */
export function sayOrder(
  project: Project,
  at: string,
  boxes: readonly Kept[],
  order: ReadonlyMap<string, number> | null,
) {
  const design: Record<string, unknown> = {};
  const pages = pagesSaid(project, at);
  for (const box of boxes) {
    const number = order?.get(boxKey(box));
    if (order && number === undefined) continue;
    if (box.drawn) {
      const drawn = drawnBy(project, box.name);
      if (drawn) sayOfDrawn(project, at, drawn, { textOrder: number });
    } else Object.assign(design, saidForAll(project, at, box, { textOrder: number }, pages));
  }
  if (Object.keys(design).length) sayDesignIn(project, at, design);
}
