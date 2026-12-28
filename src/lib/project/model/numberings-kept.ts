/**
 * How the numberings of an element are kept in the shared document: each among the values of the element under a key of its
 * own, and its order among them under another. So where two each add one, both are there, and what is changed of one, or
 * where it is put, takes nothing from another that is added or changed at the same time.
 *
 * - They are values of the element itself, as what it says of its pages is (`changing/designs.ts`), and not in a map that
 *   holds them: two who each made that map would have one of them.
 * - What is said of a numbering is one value, since its settings are changed with each other: of two who change the same
 *   one at once, the last holds.
 * - The orders are keys that sort, as those of the elements and the kinds are. Of two that are the same, the ids tell which
 *   is first, so that every copy has them alike.
 * - One that has no order is taken away. Where another changed it just as it was, what they said stays without one, and is
 *   there when the taking away is undone.
 * - Each that is turned off for an element, its own or one that reaches it, is said under a key of its own too, so that two
 *   who each turn one off have both off.
 */

import { generateKeyBetween, generateNKeysBetween } from 'fractional-indexing';
import type * as Y from 'yjs';
import type { Numbering } from '$lib/api/numberings';
import { numberingIn, saysSame } from './numberings-read';

/** What stands before the id of a numbering: where what is said of it is kept, where its order is, and where it is said to be off. */
const SAID = 'numbering:';
const ORDER = 'numberingOrder:';
const OFF = 'numberingOff:';

export const keysOfNumbering = (id: string) => ({
  said: SAID + id,
  order: ORDER + id,
  off: OFF + id,
});

/** Whether a value of an element is of one of its numberings, or says that one is turned off for it. */
export const isOfNumbering = (key: string): boolean =>
  [SAID, ORDER, OFF].some((one) => key.startsWith(one));

/** The values of an element. */
type Values = Y.Map<unknown>;

interface Placed {
  of: Numbering;
  order: string;
}

/** What each value was read as: the shared document gives the same one for as long as it is not changed. */
const read = new WeakMap<object, Numbering | null>();

function numberingOf(id: string, value: unknown): Numbering | null {
  if (!value || typeof value !== 'object') return null;
  let of = read.get(value);
  if (of === undefined) read.set(value, (of = numberingIn({ ...value, id })));
  return of;
}

function placedBy(keys: Iterable<string>, valueOf: (key: string) => unknown): Placed[] {
  const out: Placed[] = [];
  for (const key of keys) {
    if (!key.startsWith(SAID)) continue;
    const id = key.slice(SAID.length);
    const order = valueOf(ORDER + id);
    const of = typeof order === 'string' ? numberingOf(id, valueOf(key)) : null;
    if (of) out.push({ of, order: order as string });
  }
  return out.sort((a, b) =>
    a.order < b.order ? -1 : a.order > b.order ? 1 : a.of.id < b.of.id ? -1 : 1,
  );
}

const placedIn = (values: Values) => placedBy(values.keys(), (key) => values.get(key));

/** The numberings among some values, in their order: `keys` are all that there are, and `valueOf` tells what is under one, as at another moment. */
export const numberingsBy = (
  keys: Iterable<string>,
  valueOf: (key: string) => unknown,
): Numbering[] => placedBy(keys, valueOf).map(({ of }) => of);

/** The lists that were given last. */
const given = new WeakMap<Values, readonly Numbering[]>();
const NONE: readonly Numbering[] = [];

/** The numberings that an element is kept with, in their order: the same list for as long as none of them is another. */
export function numberingsKept(values: Values | undefined): readonly Numbering[] {
  if (!values) return NONE;
  const now = placedIn(values).map(({ of }) => of);
  const last = given.get(values) ?? NONE;
  if (now.length === last.length && now.every((of, n) => of === last[n])) return last;
  given.set(values, now);
  return now;
}

/** The ids of those that are turned off, among some values as `numberingsBy` has them: in an order that is the same in every copy. */
export const turnedOffBy = (keys: Iterable<string>, valueOf: (key: string) => unknown): string[] =>
  [...keys]
    .filter((key) => key.startsWith(OFF) && valueOf(key) === true)
    .map((key) => key.slice(OFF.length))
    .sort();

/** The ids of those that are turned off for an element. */
export const turnedOffIn = (values: Values | undefined): string[] =>
  values ? turnedOffBy(values.keys(), (key) => values.get(key)) : [];

// ---- kept, as part of a change ----

/** Turns numberings off for an element, or on again. */
export function turnNumberings(values: Values, ids: readonly string[], on: boolean) {
  const off = turnedOffIn(values);
  for (const id of ids) {
    if (off.includes(id) !== on) continue;
    if (on) values.delete(OFF + id);
    else values.set(OFF + id, true);
  }
}

/** Keeps what is said of a numbering that is there, where that is something else than before. */
export function keepNumbering(values: Values, { id, ...said }: Numbering) {
  if (!saysSame(values.get(SAID + id), said)) values.set(SAID + id, said);
}

/** Gives an element numberings, from a place among its own on or last. One that it has by the same id stays as it is, also where that cannot be read. */
export function addNumberingsTo(values: Values, numberings: readonly Numbering[], at = Infinity) {
  for (const one of numberings) {
    const of = numberingIn(one);
    if (!of || values.has(ORDER + of.id)) continue;
    values.set(ORDER + of.id, orderAt(values, at++));
    keepNumbering(values, of);
  }
}

/** The order that has a numbering stand at a place among those of an element. Where the two about it have the same, all are given others. */
function orderAt(values: Values, at: number): string {
  const all = placedIn(values);
  const index = Math.max(0, Math.min(at, all.length));
  const [before, after] = [all[index - 1]?.order ?? null, all[index]?.order ?? null];
  if (before === null || after === null || before < after) return generateKeyBetween(before, after);
  const orders = generateNKeysBetween(null, null, all.length + 1);
  all.forEach(({ of }, n) => values.set(ORDER + of.id, orders[n < index ? n : n + 1]));
  return orders[index];
}

/** Puts the numberings of an element in the order of some ids: only those that come to stand elsewhere are given another. */
export function orderNumberingsOf(values: Values, ids: readonly string[]) {
  const all = placedIn(values);
  const next = [...all].sort((a, b) => ids.indexOf(a.of.id) - ids.indexOf(b.of.id));
  if (next.every((one, n) => one === all[n])) return;
  const had = all.map(({ order }) => order);
  const orders =
    new Set(had).size === had.length ? had : generateNKeysBetween(null, null, had.length);
  for (const [n, { of, order }] of next.entries())
    if (order !== orders[n]) values.set(ORDER + of.id, orders[n]);
}

/** Takes numberings away from an element. */
export function dropNumberings(values: Values, ids: readonly string[]) {
  for (const id of ids) for (const key of [SAID + id, ORDER + id]) values.delete(key);
}

/** Whether an item is the order of a numbering that another has changed: where the adding is undone, what they said would go with it. */
export function isOrderOfOthers({ parent, parentSub }: Y.Item, me: number): boolean {
  if (!parentSub?.startsWith(ORDER)) return false;
  const said = (parent as Values)._map.get(SAID + parentSub.slice(ORDER.length));
  return !!said && !said.deleted && said.id.client !== me;
}
