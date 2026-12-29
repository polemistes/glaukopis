/**
 * The menu of a right click on a page: what can be done with what is under the pointer, as beside
 * the pages and in the same order, of a text what is said of the numbers along it, and under that all that lies there, to be
 * taken from the menu however well hidden it is. A number has the menu that it has in the text. What is there is taken first, as a click takes it, unless it is
 * already taken, alone or with others, or words that are marked.
 */

import { paragraphsSelected } from '$lib/editor/numbered';
import { t } from '$lib/i18n';
import { numberingItem, numberItem } from '$lib/numberings/menu';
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
function onMarked({ lent: { pages, writing } }: Doing, { page, x, y }: Point): boolean {
  const map = writing.mark ? pages.mapNow(page) : undefined;
  return !!map && writing.isOnMark(map, x, y);
}

/** Of the paragraphs that are selected in a text, or the one the cursor is in: which numberings are on for them, and the menu of the numbers of their lines. */
function ofNumbers({ lent: { project, at, writing, numbers } }: Doing): MenuItem[] {
  const { paragraphs: of } = writing;
  if (!of) return [];
  const { element, view } = of;
  const { paragraphs, alone } = paragraphsSelected(view.state);
  const items = [
    numberingItem({
      project,
      at,
      element,
      paragraphs: paragraphs.map(({ steps }) => steps),
      alone,
    }),
    numberItem({ project, at, numbers: numbers.selected() }),
  ].filter((one) => one !== null);
  return items.length ? [{ kind: 'separator' }, ...items] : [];
}

export async function rightClick(doing: Doing, event: MouseEvent, point: Point) {
  event.preventDefault();
  const { pages, taking, press, numbers } = doing.lent;
  const [map, size] = [await pages.map(point.page), pages.pages[point.page - 1]];
  if (!map || !size || numbers.menu(event, point)) return;
  if (!onMarked(doing, point)) {
    const { x, y } = point;
    const isThing = (way: Way) => stepOf(way) !== 'page' && !way.over;
    // In the text that is written in the cursor goes where one presses.
    const keeps =
      !taking.follows && taking.all.some((way) => isThing(way) && isOn(way, map, size, x, y));
    if (!keeps) await press(point);
  }
  const lies = await under(doing, point);
  openContextMenu(event, [
    ...doing.items(),
    ...ofNumbers(doing),
    { kind: 'separator' },
    ...(lies.length > 1 ? [{ kind: 'heading' as const, label: t('doing-select') }, ...lies] : []),
  ]);
}
