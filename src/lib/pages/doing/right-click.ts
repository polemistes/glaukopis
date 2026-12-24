/**
 * The menu of a right click on a page: what can be done with what is under the pointer, as beside
 * the pages and in the same order, and under that all that lies there, to be taken from the menu
 * however well hidden it is. What is there is taken first, as a click takes it, unless it is
 * already taken, alone or with others, or words that are marked.
 */

import { t } from '$lib/i18n';
import { openContextMenu, type MenuItem } from '$lib/ui/menu.svelte';
import type { Point } from '../taking.svelte';
import { same, stepOf, type Way } from '../ways';
import type { Doing } from './doing.svelte';
import { isOn, layersAt } from './layers';

/** All that lies at a point of a page, from front to back, and last the page itself. */
async function under(doing: Doing, point: Point): Promise<MenuItem[]> {
  const { pages, taking, adjusting } = doing.lent;
  const ways = await taking.at(point);
  const page = ways[0]?.page ?? point.page;
  const [map, size] = [await pages.map(page), pages.pages[page - 1]];
  if (!map || !size) return [];
  return layersAt(ways, map, size, adjusting.about).map(({ way, name, words }) => ({
    label: words ? t('pages-told-of', { what: name, words }) : name,
    checked: taking.all.some((one) => same(one, way)),
    action: () => void taking.take(way),
  }));
}

/** Whether a point is on the words that are marked. */
function onMarked({ lent: { pages, selecting } }: Doing, { page, x, y }: Point): boolean {
  const map = selecting.has ? pages.mapNow(page) : undefined;
  return (
    !!map &&
    selecting
      .litOn(map)
      .some((lit) => x >= lit.x && x <= lit.x + lit.width && y >= lit.y && y <= lit.y + lit.height)
  );
}

export async function rightClick(doing: Doing, event: MouseEvent, point: Point) {
  event.preventDefault();
  const { pages, taking, selecting } = doing.lent;
  const [map, size] = [await pages.map(point.page), pages.pages[point.page - 1]];
  if (!map || !size) return;
  if (!onMarked(doing, point)) {
    selecting.clear();
    const { x, y } = point;
    const isThing = (way: Way) => stepOf(way) !== 'page' && !way.over;
    const keeps = taking.all.some((way) => isThing(way) && isOn(way, map, size, x, y));
    if (!keeps) await taking.press(point);
  }
  const lies = await under(doing, point);
  openContextMenu(event, [
    ...doing.items(),
    { kind: 'separator' },
    ...(lies.length > 1 ? [{ kind: 'heading' as const, label: t('doing-select') }, ...lies] : []),
  ]);
}
