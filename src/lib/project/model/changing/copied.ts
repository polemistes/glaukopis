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
import { newId } from '$lib/util/id';
import { TARGET } from '../schema';
import type { Bound, When } from '../solve';
import { THINGS } from '../things-said';
import type { TimelineSettings } from '../types';

/** Of an id that something had, the one that its copy has. */
type Ids = Map<string, string>;

const parts = (within: Y.XmlFragment | null) =>
  (within?.toArray() ?? []) as (Y.XmlElement | Y.XmlText)[];

/** Marks of which a target has another id, the same wherever that target is met; nothing where they have none. */
function targetRenewed(marks: unknown, ids: Ids): Record<string, unknown> | null {
  const said = (marks as Record<string, { id?: unknown } | null> | null | undefined)?.[TARGET];
  if (typeof said?.id !== 'string' || !said.id) return null;
  if (!ids.has(said.id)) ids.set(said.id, newId());
  return { [TARGET]: { ...said, id: ids.get(said.id) } };
}

/**
 * Gives what stands in a copied text ids of its own, and puts each in `ids`, by the one it had. What had the id of an
 * element, as an image that a tool made one of (`addPicture`), has that of its copy (`elements`).
 */
export function renewIds(
  within: Y.XmlFragment | null,
  ids: Ids,
  elements: ReadonlyMap<string, string>,
) {
  for (const one of parts(within)) {
    if (one instanceof Y.XmlText) {
      let at = 0;
      for (const { insert, attributes } of one.toDelta() as {
        insert: unknown;
        attributes?: unknown;
      }[]) {
        const length = typeof insert === 'string' ? insert.length : 1;
        const renewed = targetRenewed(attributes, ids);
        if (renewed) one.format(at, length, renewed);
        at += length;
      }
      continue;
    }
    const isField = one.nodeName === 'field';
    const had = (isField || THINGS.includes(one.nodeName)) && one.getAttribute('id');
    if (had) {
      // Of two that had the same, what pointed to them pointed to the first.
      const isFirst = !ids.has(had);
      const id = (isFirst && elements.get(had)) || newId();
      if (isFirst) ids.set(had, id);
      one.setAttribute('id', id);
    }
    const marks = isField ? (one.getAttribute('marks') as unknown) : null;
    const renewed = targetRenewed(marks, ids);
    if (renewed)
      one.setAttribute('marks', { ...(marks as object), ...renewed } as unknown as string);
    renewIds(one, ids, elements);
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
