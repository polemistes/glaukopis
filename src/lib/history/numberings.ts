/**
 * What changed of the numberings of the elements between two moments (`api/numberings.ts`): those that belong to an element,
 * where they are turned off, and at which paragraphs they are started and stopped. Each is a change of its own.
 *
 * Where a numbering is gone, so is all that was said of it, by the one act of taking it away: that is told with it, and
 * taken back with it. The numbers that it had in the text are among the passages, as other things in the text are.
 */

import * as Y from 'yjs';
import type { Numbering } from '$lib/api/numberings';
import { keysOfNumbering, numberingsBy, turnedOffBy } from '$lib/project/model/numberings-kept';
import { numberingsTurnedIn, saysSame } from '$lib/project/model/numberings-read';
import { entryAt, idWord, keysOf, valueAt, type At } from './moments';
import type { ElementChange, NumberingTurnedAt } from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyType = Y.AbstractType<any>;

/** Who made and deleted the items, as in `reading.ts`. */
interface Who {
  maker(client: number): string | null;
  deleter(id: Y.ID): string | null;
}

const valueOf = (item: Y.Item | null): unknown => item?.content.getContent().at(-1);

/**
 * Who had something within what is kept under a key be another than it was: the last who did. All of it is kept as one, and
 * the last who changed that may have changed something else in it.
 */
function whoChanged(
  type: AnyType,
  key: string,
  { before, after, who }: Between,
  of: (value: unknown) => unknown = (value) => value,
): string | null {
  const then = entryAt(type, key, before);
  let item = (type._map.get(key) as Y.Item | undefined) ?? null;
  while (item && !after.made(item.id.client, item.id.clock)) item = item.left;
  if (item && !after.seen(item) && of(valueOf(item)) !== undefined) return who.deleter(item.id);
  for (; item && item !== then; item = item.left)
    if (!saysSame(of(valueOf(item)), of(valueOf(item.left)))) return who.maker(item.id.client);
  return null;
}

/** Two moments, and who is who. */
interface Between {
  before: At;
  after: At;
  who: Who;
}

/** The numberings that an element has at a moment, in their order. */
const numberingsAt = (node: AnyType, at: At): Numbering[] =>
  numberingsBy(keysOf(node), (key) => valueAt(node, key, at));

/** The numberings that a project has at a moment, by their ids alone. */
export const numberingIds = (nodes: Iterable<AnyType>, at: At): Set<string> =>
  new Set([...nodes].flatMap((node) => numberingsAt(node, at).map(idOf)));

const idOf = ({ id }: Numbering) => id;

/** Which numberings are started or stopped at a paragraph otherwise than they were: of one that was there at both moments. */
export function turnedChanged(block: Y.XmlElement, between: Between): (NumberingTurnedAt & By)[] {
  const item = block._item!;
  if (!between.before.seen(item) || !between.after.seen(item)) return [];
  const said = (at: At) => numberingsTurnedIn(valueAt(block, 'numberings', at)) ?? {};
  const [then, now] = [said(between.before), said(between.after)];
  const ids = [...new Set([...Object.keys(then), ...Object.keys(now)])];
  return ids
    .filter((id) => !saysSame(then[id], now[id]))
    .map((id) => ({
      ...{ id, block: idWord(item.id), was: then[id] ?? null, is: now[id] ?? null },
      by: whoChanged(block, 'numberings', between, (value) => numberingsTurnedIn(value)?.[id]),
    }));
}

interface By {
  id: string;
  by: string | null;
}

/** An element that was there at both moments, with where numberings are started and stopped otherwise in its text. */
export interface ElementNumbered {
  element: string;
  node: AnyType;
  turned: readonly (NumberingTurnedAt & By)[];
}

/**
 * The changes of the numberings of some elements, by the element. `gone` are the ids of those that were in the project and
 * are not: what was said of them is told with the change that took them away.
 */
export function numberingsChanged(
  elements: readonly ElementNumbered[],
  between: Between,
  gone: ReadonlySet<string>,
): ElementChange[] {
  const out: ElementChange[] = [];
  const wentWith = (id: string) => out.find((c) => c.numbering?.id === id && !c.numbering.is);
  for (const { element, node } of elements) {
    const [then, now] = [between.before, between.after].map((at) => numberingsAt(node, at));
    const ids = [...new Set([...then, ...now].map(idOf))];
    for (const id of ids) {
      const of = (list: readonly Numbering[]) => list.find((one) => one.id === id) ?? null;
      const [was, is] = [of(then), of(now)];
      if (saysSame(was, is)) continue;
      // One that is gone has no order any more, though what is said of it may stay (`numberings-kept.ts`).
      const { said, order } = keysOfNumbering(id);
      const by = (is && whoChanged(node, said, between)) ?? whoChanged(node, order, between);
      const index = then.findIndex((one) => one.id === id);
      out.push({ element, kind: 'numbering', numbering: { id, was, is, index }, by });
    }
    const both = (list: readonly Numbering[], other: readonly Numbering[]) =>
      list.map(idOf).filter((id) => other.some((one) => one.id === id));
    const order = both(then, now);
    if (!saysSame(order, both(now, then))) {
      const who = order.map((id) => whoChanged(node, keysOfNumbering(id).order, between));
      out.push({ element, kind: 'numberings', order, by: who.find((by) => by !== null) ?? null });
    }
  }
  for (const { element, node, turned } of elements) {
    const at = (moment: At) => turnedOffBy(keysOf(node), (key) => valueAt(node, key, moment));
    const [then, now] = [at(between.before), at(between.after)];
    for (const id of new Set([...then, ...now])) {
      const isOff = now.includes(id);
      if (isOff === then.includes(id)) continue;
      if (gone.has(id)) {
        const change = wentWith(id)?.numbering;
        if (change) (change.off ??= []).push(element);
        continue;
      }
      const by = whoChanged(node, keysOfNumbering(id).off, between);
      out.push({
        ...{ element, kind: isOff ? 'numbering-off' : 'numbering-on' },
        ...{ numbering: { id }, by },
      });
    }
    for (const { id, by, ...one } of turned) {
      if (gone.has(id)) {
        const change = wentWith(id)?.numbering;
        if (change) (change.turned ??= []).push(one);
        continue;
      }
      const known = out.find(
        (c) => c.element === element && c.kind === 'numbering-turned' && c.numbering?.id === id,
      );
      if (known) known.numbering!.turned!.push(one);
      else out.push({ element, kind: 'numbering-turned', numbering: { id, turned: [one] }, by });
    }
  }
  return out;
}
