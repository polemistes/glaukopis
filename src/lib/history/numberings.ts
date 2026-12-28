/**
 * What changed of the numberings of the elements between two moments (`api/numberings.ts`): those that belong to an element,
 * where they are turned off, and for which paragraphs they are turned on or off alone. Each is a change of its own.
 *
 * Where a numbering is gone, so is all that was said of it, by the one act of taking it away: that is told with it, and
 * taken back with it. The numbers that it had in the text are among the passages, as other things in the text are.
 */

import * as Y from 'yjs';
import type { Numbering } from '$lib/api/numberings';
import {
  idsIn,
  numberingsHeldIn,
  numberingsIn,
  saysSame,
} from '$lib/project/model/numberings-read';
import { entryAt, idWord, valueAt, type At } from './moments';
import type { ElementChange, NumberingHeld } from './types';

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
  of: (value: unknown) => unknown,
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

/** The numberings that a project has at a moment, by their ids alone. */
export const numberingIds = (nodes: Iterable<AnyType>, at: At): Set<string> =>
  new Set([...nodes].flatMap((node) => numberingsIn(valueAt(node, 'numberings', at)).map(idOf)));

const idOf = ({ id }: Numbering) => id;

/** For which paragraphs a numbering is said otherwise than it was: of a paragraph that was there at both moments. */
export function heldChanged(block: Y.XmlElement, between: Between): (NumberingHeld & By)[] {
  const item = block._item!;
  if (!between.before.seen(item) || !between.after.seen(item)) return [];
  const said = (at: At) => numberingsHeldIn(valueAt(block, 'numberings', at)) ?? {};
  const [then, now] = [said(between.before), said(between.after)];
  const ids = [...new Set([...Object.keys(then), ...Object.keys(now)])];
  return ids
    .filter((id) => then[id] !== now[id])
    .map((id) => ({
      ...{ id, block: idWord(item.id), was: then[id] ?? null, is: now[id] ?? null },
      by: whoChanged(block, 'numberings', between, (value) => numberingsHeldIn(value)?.[id]),
    }));
}

interface By {
  id: string;
  by: string | null;
}

/** An element that was there at both moments, with what was said otherwise of its paragraphs. */
export interface ElementNumbered {
  element: string;
  node: AnyType;
  held: readonly (NumberingHeld & By)[];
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
    const at = (moment: At) => numberingsIn(valueAt(node, 'numberings', moment));
    const [then, now] = [at(between.before), at(between.after)];
    const ids = [...new Set([...then, ...now].map(idOf))];
    for (const id of ids) {
      const of = (list: readonly Numbering[]) => list.find((one) => one.id === id) ?? null;
      const [was, is] = [of(then), of(now)];
      if (saysSame(was, is)) continue;
      const by = whoChanged(
        node,
        'numberings',
        between,
        (value) => of(numberingsIn(value)) ?? undefined,
      );
      const index = then.findIndex((one) => one.id === id);
      out.push({ element, kind: 'numbering', numbering: { id, was, is, index }, by });
    }
    const both = (list: readonly Numbering[], other: readonly Numbering[]) =>
      list.map(idOf).filter((id) => other.some((one) => one.id === id));
    const order = both(then, now);
    if (!saysSame(order, both(now, then))) {
      const by = whoChanged(node, 'numberings', between, (value) => both(numberingsIn(value), now));
      out.push({ element, kind: 'numberings', order, by });
    }
  }
  for (const { element, node, held } of elements) {
    const at = (moment: At) => idsIn(valueAt(node, 'numberingsOff', moment));
    const [then, now] = [at(between.before), at(between.after)];
    for (const id of new Set([...then, ...now])) {
      const isOff = now.includes(id);
      if (isOff === then.includes(id)) continue;
      if (gone.has(id)) {
        const change = wentWith(id)?.numbering;
        if (change) (change.off ??= []).push(element);
        continue;
      }
      const by = whoChanged(node, 'numberingsOff', between, (value) =>
        idsIn(value).includes(id) ? true : undefined,
      );
      out.push({
        ...{ element, kind: isOff ? 'numbering-off' : 'numbering-on' },
        ...{ numbering: { id }, by },
      });
    }
    for (const { id, by, ...one } of held) {
      if (gone.has(id)) {
        const change = wentWith(id)?.numbering;
        if (change) (change.held ??= []).push(one);
        continue;
      }
      const known = out.find(
        (c) => c.element === element && c.kind === 'numbering-held' && c.numbering?.id === id,
      );
      if (known) known.numbering!.held!.push(one);
      else out.push({ element, kind: 'numbering-held', numbering: { id, held: [one] }, by });
    }
  }
  return out;
}
