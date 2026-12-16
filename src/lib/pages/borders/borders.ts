/**
 * The borders of all boxes of a page, shown on the screen alone where the
 * switch in the bar over the pages is on (`PagesTools.svelte`, the setting
 * `pagesBorders`): a thin line round every box, also round one that shows
 * nothing on this page, as the running text where it has ended, a head that
 * says nothing on the first page of a chapter, or a box that waits for what
 * it is to contain. Nothing of it is printed or exported.
 */

import type { PageMap } from '$lib/api/pages';

/** A box as its border is drawn: where it stands, in points, by how many degrees it is turned about its middle, and whether anything is seen in it. */
export interface Border {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  turn: number;
  empty: boolean;
}

/** The borders of the boxes of a page: those that show something, and those that show nothing. */
export function bordersOf(map: Pick<PageMap, 'boxes' | 'empty'>): Border[] {
  const border = (
    { name, x, y, width, height, turn }: Omit<Border, 'turn' | 'empty'> & { turn?: number },
    empty: boolean,
  ): Border => ({ name, x, y, width, height, turn: turn ?? 0, empty });
  return [
    ...map.boxes.map((box) => border(box, false)),
    ...(map.empty ?? []).map((box) => border(box, true)),
  ].filter((box) => box.width > 0 || box.height > 0);
}
