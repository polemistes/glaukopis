/**
 * The places in the texts that a document keeps, of the passage of a comment and of what was
 * adjusted on the pages, after an undo or a redo.
 *
 * Such a place names a letter, or a thing, by the number it has in the shared document. What an undo brings
 * back is written anew there, under other numbers, and that the one is the other is known to this copy alone, and
 * only while the document is open. So the places are written again, by the numbers that hold now: else
 * nothing would be found at them once the document is opened again, nor by another who has it.
 */

import * as Y from 'yjs';
import { ADJUSTED } from './changing/designs';
import { TIDY } from './origins';
import type { Project } from './project.svelte';

/** The number that something has now, after each time it was brought back. */
function now(doc: Y.Doc, id: Y.ID): Y.ID {
  while (Y.getState(doc.store, id.client) > id.clock) {
    const item: Y.Item | Y.GC = Y.getItem(doc.store, id);
    if (!(item instanceof Y.Item) || !item.redone) break;
    id = Y.createID(item.redone.client, item.redone.clock + id.clock - item.id.clock);
  }
  return id;
}

/** The same place by the numbers that hold now; nothing where it is as it was. */
function placeNow(doc: Y.Doc, encoded: Uint8Array): Uint8Array | null {
  try {
    const { type, tname, item, assoc } = Y.decodeRelativePosition(encoded);
    const [stands, letter] = [type && now(doc, type), item && now(doc, item)];
    if (stands === type && letter === item) return null;
    return Y.encodeRelativePosition(new Y.RelativePosition(stands, tname, letter, assoc));
  } catch {
    // What another program wrote amiss is left as it is.
    return null;
  }
}

/** A value with both of its ends as they are now; nothing where they are as they were. */
function endsNow(doc: Y.Doc, value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') return null;
  const ends = ['from', 'to'].flatMap((end) => {
    const place = (value as Record<string, unknown>)[end];
    const renewed = place instanceof Uint8Array ? placeNow(doc, place) : null;
    return renewed ? [[end, renewed] as const] : [];
  });
  return ends.length ? { ...value, ...Object.fromEntries(ends) } : null;
}

/** Writes a value in the place of another that says the same, so that the steps of undo go by it as they did by that. */
function replace(map: Y.Map<unknown>, key: string, value: unknown) {
  const was = map._map.get(key);
  map.set(key, value);
  if (was) was.redone = map._map.get(key)!.id;
}

/** Writes the places again that name what was brought back; no change of the writer's, and no step of undo. */
export function renewPlaces(p: Project) {
  const all: [Y.Map<unknown>, string, Record<string, unknown>][] = [];
  const look = (map: Y.Map<unknown> | undefined, key: string) => {
    const renewed = map && endsNow(p.doc, map.get(key));
    if (renewed) all.push([map, key, renewed]);
  };
  for (const element of p.elementsOfPages()) {
    const node = p.yNodes.get(element);
    for (const key of node?.keys() ?? []) if (key.startsWith(ADJUSTED)) look(node, key);
  }
  for (const thread of p.yComments.values()) look(thread, 'passage');
  if (all.length) p.doc.transact(() => all.forEach((one) => replace(...one)), TIDY);
}
