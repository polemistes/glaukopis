/**
 * What stands in a text and is pointed to, each by an id of its own, and what points to it, where the text is
 * a copy of another: an image, an equation, a table, a count, and words that are made a target. Two of one
 * id could not be told apart, so those of a copy have others than those of the original; and what in the copy pointed to
 * something that was copied with it points to the copy of that, as do a time and the lanes of a timeline that name elements.
 * What points to anything else points where it did.
 *
 * Here it is done in the shared document, for what is copied within a project (`elements.ts`). What goes by
 * way of another form does the same there: elements to another document (`projects/portable.ts`), and what is
 * copied while one writes (`editor/plugins.ts`).
 */

import * as Y from 'yjs';
import { idOf, newId } from '$lib/util/id';
import { TARGET } from '../schema';
import type { Bound, When } from '../solve';
import { THINGS } from '../things-said';
import type { TimelineSettings } from '../types';

/** Of an id that something had, the one that its copy has. */
type Ids = Map<string, string>;

const parts = (within: Y.XmlFragment | null) =>
  (within?.toArray() ?? []) as (Y.XmlElement | Y.XmlText)[];

/**
 * The id that an element which is a copy gives something that had one in its original: the same each time that it takes
 * that from there, so that what points to it in the copy points there still when the copy has taken the text of its
 * original again (`takeOriginal`).
 */
export const copiedId = (copy: string, had: string): string => idOf(`${copy} ${had}`);

/** Marks of which a target has another id, the same wherever that target is met; nothing where they have none. */
function targetRenewed(marks: unknown, ids: Ids, copy: string): Record<string, unknown> | null {
  const said = (marks as Record<string, { id?: unknown } | null> | null | undefined)?.[TARGET];
  if (typeof said?.id !== 'string' || !said.id) return null;
  if (!ids.has(said.id)) ids.set(said.id, copiedId(copy, said.id));
  return { [TARGET]: { ...said, id: ids.get(said.id) } };
}

/** Gives every count in a text an id, though nothing points to it yet, so that a copy knows it by that. */
export function nameCounts(within: Y.XmlFragment | null) {
  for (const one of parts(within)) {
    if (one instanceof Y.XmlText) continue;
    if (one.nodeName !== 'field') nameCounts(one);
    else if (one.getAttribute('says') === 'count' && !one.getAttribute('id'))
      one.setAttribute('id', newId());
  }
}

/** Gives what stands in a text of the element `copy` ids of its own, and puts each in `ids`, by the one it had. */
export function renewIds(within: Y.XmlFragment | null, ids: Ids, copy: string) {
  for (const one of parts(within)) {
    if (one instanceof Y.XmlText) {
      let at = 0;
      for (const { insert, attributes } of one.toDelta() as {
        insert: unknown;
        attributes?: unknown;
      }[]) {
        const length = typeof insert === 'string' ? insert.length : 1;
        const renewed = targetRenewed(attributes, ids, copy);
        if (renewed) one.format(at, length, renewed);
        at += length;
      }
      continue;
    }
    const isField = one.nodeName === 'field';
    const had = (isField || THINGS.includes(one.nodeName)) && one.getAttribute('id');
    if (had) {
      // Of two that had the same, what pointed to them pointed to the first.
      const id = ids.has(had) ? newId() : copiedId(copy, had);
      if (!ids.has(had)) ids.set(had, id);
      one.setAttribute('id', id);
    }
    const marks = one.getAttribute('marks') as unknown;
    const renewed = targetRenewed(marks, ids, copy);
    if (renewed)
      one.setAttribute('marks', { ...(marks as object), ...renewed } as unknown as string);
    renewIds(one, ids, copy);
  }
}

/** Has the cross-references of a copied text point to what `point` says of what they pointed to. */
export function pointAnew(within: Y.XmlFragment | null, point: (id: string) => string) {
  for (const one of parts(within)) {
    if (one instanceof Y.XmlText) continue;
    const target = one.nodeName === 'crossref' && one.getAttribute('target');
    if (target && point(target) !== target) one.setAttribute('target', point(target));
    pointAnew(one, point);
  }
}

/** A time that names elements, naming what `point` says of them. */
export function whenPointed(when: When, point: (id: string) => string): When {
  const bound = (b: Bound): Bound => {
    const out = { ...b };
    for (const key of ['after', 'before', 'during'] as const) {
      const id = out[key];
      if (id) out[key] = point(id);
    }
    return out;
  };
  return when.end
    ? { start: bound(when.start), end: bound(when.end) }
    : { start: bound(when.start) };
}

/** What is said of a timeline, whose lanes name what `point` and `kind` say of the elements and the kinds that they name. */
export function timelinePointed(
  said: TimelineSettings,
  point: (id: string) => string,
  kind: (id: string) => string = (id) => id,
): TimelineSettings {
  if (!said.lanes) return said;
  const lanes = said.lanes.map((lane) => ({
    ...lane,
    ...(lane.element ? { element: point(lane.element) } : {}),
    ...(lane.kind ? { kind: kind(lane.kind) } : {}),
  }));
  return { ...said, lanes };
}
