/**
 * The pile that lies on a page put in another order: a box brought right in front of another, or right
 * behind it, as a line of *Layers* is dragged. Where a box comes is a number, `order`, the higher in
 * front, and among those of one number it is by their names; so where there is no number left between
 * two, some of the others are moved too, and never more of them than must be. It is said for that page
 * alone.
 */

import type { MapBox, PageMap } from '$lib/api/pages';
import { sayOfBoxHere } from '../boxes/here';
import type { Lent } from './lent';

/** The boxes of a page from back to front, those that share a name once, since what is said is said of all of them. */
const pileOn = (map: PageMap): MapBox[] =>
  map.boxes.filter((box, i, all) => all.findIndex((one) => one.name === box.name) === i);

const orderOf = (box: Pick<MapBox, 'order'>) => box.order ?? 0;

/** The order that is to be said of a box, by its name, and of others with it, for it to come right in front of another or right behind it; nothing where it does. */
export function ordersFor(
  map: PageMap,
  name: string,
  beside: string,
  behind: boolean,
): Map<string, number> {
  const pile = pileOn(map);
  const was = pile.findIndex((box) => box.name === name);
  const rest = pile.filter((box) => box.name !== name);
  const at = rest.findIndex((box) => box.name === beside) + (behind ? 0 : 1);
  if (was < 0 || !rest.some((box) => box.name === beside) || at === was) return new Map();
  /** So many others are moved away from it, one after another, as far as each must be to come after the one before it. */
  const moved = (others: readonly MapBox[], way: 1 | -1, next?: MapBox) => {
    const step = (from: number) => (way > 0 ? Math.floor(from) + 1 : Math.ceil(from) - 1);
    let last = next ? step(orderOf(next)) : step(orderOf(others[0]) - 2 * way);
    const out = new Map([[name, last]]);
    for (const box of others) {
      if (way * (orderOf(box) - last) > 0) break;
      last = step(last);
      out.set(box.name, last);
    }
    return out;
  };
  const [before, after] = [rest.slice(0, at), rest.slice(at)];
  const [up, down] = [moved(after, 1, before.at(-1)), moved([...before].reverse(), -1, after[0])];
  return down.size < up.size ? down : up;
}

/** Which text goes through a box, told from others; nothing of one that has no text that could go on in another. */
const textIn = ({ carries, said }: MapBox): string | null =>
  carries === 'text' ? carries : carries === 'element' ? `${carries} ${said}` : null;

/**
 * A text goes through its boxes on a page in the order they are drawn in, where nothing else is said.
 * What lies in front of what is not to change that: where it would, how the text goes is said as it
 * is now, by the names of the boxes.
 */
async function textOrders(
  { pages }: Pick<Lent, 'pages'>,
  map: PageMap,
  orders: ReadonlyMap<string, number>,
): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  const pile = pileOn(map);
  const texts = new Set(pile.flatMap((box) => (orders.has(box.name) && textIn(box)) || []));
  for (const text of texts) {
    const boxes = pile.filter((box) => textIn(box) === text);
    if (boxes.length < 2) continue;
    const told = await Promise.all(
      boxes.map((box) => pages.all({ page: map.number, box: box.name })),
    );
    const all = boxes.map((box, i) => {
      const said = (told[i]?.look as Record<string, unknown> | undefined)?.textOrder;
      const now = orderOf(box);
      const own = typeof said === 'number' ? said : null;
      return { name: box.name, now: own ?? now, then: own ?? orders.get(box.name) ?? now };
    });
    const by = (key: 'now' | 'then') =>
      [...all].sort((a, b) => a[key] - b[key]).map(({ name }) => name);
    const now = by('now');
    if (by('then').some((name, i) => name !== now[i]))
      now.forEach((name, i) => out.set(name, i + 1));
  }
  return out;
}

/** Says of the boxes of a page in which order they come, for that page alone, as part of a change. */
async function ordersSaid(
  lent: Pick<Lent, 'project' | 'at' | 'pages'>,
  map: PageMap,
  orders: ReadonlyMap<string, number>,
): Promise<() => void> {
  const { project, at, pages } = lent;
  const texts = await textOrders(lent, map, orders);
  return () => {
    for (const box of pileOn(map)) {
      const [order, textOrder] = [orders.get(box.name), texts.get(box.name)];
      if (order === undefined && textOrder === undefined) continue;
      const said = {
        ...(order === undefined ? {} : { order }),
        ...(textOrder === undefined ? {} : { textOrder }),
      };
      sayOfBoxHere(project, at, map, box, said, pages.asleep);
    }
  };
}

/** Brings a box of a page right in front of another there, or right behind it, by their names: one step of undo. Whether anything was to be done. */
export async function putInPile(
  lent: Pick<Lent, 'project' | 'at' | 'pages' | 'adjusting'>,
  page: number,
  name: string,
  beside: string,
  behind: boolean,
): Promise<boolean> {
  const map = await lent.pages.map(page);
  const orders = map ? ordersFor(map, name, beside, behind) : new Map<string, number>();
  if (!map || !orders.size) return false;
  const say = await ordersSaid(lent, map, orders);
  lent.adjusting.change(say);
  return true;
}

/**
 * The orders that are to be said for some boxes of a page, by their names, to come in front of all
 * others there, or behind them: they keep their order among each other. Nothing where they do.
 */
export function ordersToEnd(
  map: PageMap,
  names: readonly string[],
  front: boolean,
): Map<string, number> {
  const pile = pileOn(map);
  const those = pile.filter((box) => names.includes(box.name));
  const end = front ? pile.slice(pile.length - those.length) : pile.slice(0, those.length);
  const out = new Map<string, number>();
  if (end.every((box) => those.includes(box))) return out;
  let boxes = pile;
  for (const { name } of front ? those : [...those].reverse()) {
    const others = boxes.filter((box) => box.name !== name);
    const beside = others[front ? others.length - 1 : 0].name;
    for (const [of, order] of ordersFor({ ...map, boxes }, name, beside, !front))
      out.set(of, order);
    boxes = boxes
      .map((box) => ({ ...box, order: out.get(box.name) ?? box.order }))
      .sort((a, b) => orderOf(a) - orderOf(b) || (a.name < b.name ? -1 : 1));
  }
  return out;
}

/** Brings boxes in front of all others of their pages, or behind them: one step of undo. */
export async function bringToEnd(
  lent: Pick<Lent, 'project' | 'at' | 'pages' | 'adjusting'>,
  boxes: readonly { page: number; name: string }[],
  front: boolean,
) {
  const says: (() => void)[] = [];
  for (const page of new Set(boxes.map((box) => box.page))) {
    const map = await lent.pages.map(page);
    const names = boxes.filter((box) => box.page === page).map((box) => box.name);
    const orders = map && ordersToEnd(map, names, front);
    if (map && orders?.size) says.push(await ordersSaid(lent, map, orders));
  }
  if (says.length) lent.adjusting.change(() => says.forEach((say) => say()));
}
