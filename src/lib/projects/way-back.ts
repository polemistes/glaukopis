/**
 * The way back of a change in a project, which outlives the project's own
 * undo: that is gone when the project is closed, and takes back the last
 * change first. What was moved out of a project is given back to it by this,
 * whether it has been written in, closed or opened anew since.
 */

import * as Y from 'yjs';
import type { Project } from '$lib/project/model/project.svelte';
import { placeAt, standOf } from '$lib/project/model/changing/texts';
import { GIVEN_BACK } from '$lib/project/model/origins';

/** A change, and the project as it was before it: each as an update of the document. */
export interface WayBack {
  was: Uint8Array;
  change: Uint8Array;
}

type Shared = Y.AbstractType<unknown>;

/** Changes a project, and gives the way back. */
export function changed(project: Project, change: () => void): WayBack {
  const was = Y.encodeStateAsUpdate(project.doc);
  const before = Y.encodeStateVector(project.doc);
  change();
  return { was, change: Y.encodeStateAsUpdate(project.doc, before) };
}

/** Where a map of the document stands: the name of the outermost, and the keys down to it; none for what stands in a text. */
function wayTo(type: Shared): string[] | null {
  const way: string[] = [];
  for (let at = type; at._item; at = at._item.parent as Shared) {
    if (at._item.deleted || !at._item.parentSub) return null;
    way.unshift(at._item.parentSub);
    type = at._item.parent as Shared;
  }
  return type instanceof Y.Map ? [Y.findRootTypeKey(type), ...way] : null;
}

/** The map that stands there; none where there is none. */
function mapAt(doc: Y.Doc, [root, ...way]: string[]): Y.Map<unknown> | null {
  let map: unknown = doc.getMap(root);
  for (const key of way) map = map instanceof Y.Map ? map.get(key) : null;
  return map instanceof Y.Map ? map : null;
}

/** The document of a state, with the maps that a project has. */
function docOf(state: Uint8Array, project: Project): Y.Doc {
  const doc = new Y.Doc();
  for (const [name, type] of project.doc.share) if (type instanceof Y.Map) doc.getMap(name);
  Y.applyUpdate(doc, state);
  return doc;
}

/**
 * Takes the change back in the project, as its undo would have done: what it
 * took away is there again under the same ids, with all that hung on it. What
 * has been changed there again since is left as it is. It is no step of the
 * project's own undo.
 */
export function takeBack(project: Project, { was, change }: WayBack) {
  const before = docOf(was, project);
  const after = docOf(was, project);
  const places: { way: string[]; key: string; then: unknown }[] = [];
  after.once('afterTransaction', (transaction: Y.Transaction) => {
    for (const [type, keys] of transaction.changed) {
      const way = wayTo(type as Shared);
      for (const key of way ? keys : [])
        if (key)
          places.push({ way: way!, key, then: (type as unknown as Y.Map<unknown>).get(key) });
    }
  });
  Y.applyUpdate(after, change);

  project.doc.transact(() => {
    const back: { from: Y.Map<unknown>; to: Y.Map<unknown> }[] = [];
    for (const { way, key, then } of places) {
      const from = mapAt(before, way);
      const to = mapAt(project.doc, way);
      if (!from || !to || JSON.stringify(to.get(key)) !== JSON.stringify(then)) continue;
      const value = from.get(key);
      if (value === undefined) to.delete(key);
      else to.set(key, value instanceof Y.AbstractType ? value.clone() : structuredClone(value));
      const made = to.get(key);
      if (value instanceof Y.Map && made instanceof Y.Map) back.push({ from: value, to: made });
    }
    // The texts are made anew, so what says a place in one of them, as a comment on a passage does, says it anew.
    for (const { from, to } of back)
      for (const [key, value] of from) {
        if (value instanceof Y.AbstractType) continue;
        const moved = saidAnew(value, (place) => placeIn(project.doc, before, place));
        if (moved !== value) to.set(key, moved);
      }
  }, GIVEN_BACK);
  before.destroy();
  after.destroy();
}

/** A place in a text as it was, in the same text as it is made anew in another document; the place itself where it is in no text. */
function placeIn(doc: Y.Doc, before: Y.Doc, place: Uint8Array): Uint8Array {
  try {
    const at = Y.createAbsolutePositionFromRelativePosition(
      Y.decodeRelativePosition(place),
      before,
    );
    let text = at?.type as Shared | null | undefined;
    while (text?._item && !text._item.parentSub) text = text._item.parent as Shared;
    if (!(text instanceof Y.XmlFragment) || !text._item) return place;
    const way = wayTo(text._item.parent as Shared);
    const now = way && mapAt(doc, way)?.get(text._item.parentSub!);
    const stand = standOf(before, text, place);
    return (now instanceof Y.XmlFragment && stand && placeAt(now, 0, stand)) || place;
  } catch {
    // Bytes that are no place in a text.
    return place;
  }
}

/** A value with every place in a text that it says said anew; the value itself where it says none. */
function saidAnew(value: unknown, place: (bytes: Uint8Array) => Uint8Array): unknown {
  if (value instanceof Uint8Array) return place(value);
  if (!value || typeof value !== 'object') return value;
  const said = Object.entries(value).map(([key, v]) => [key, saidAnew(v, place)] as const);
  if (said.every(([key, v]) => v === (value as Record<string, unknown>)[key])) return value;
  return Array.isArray(value) ? said.map(([, v]) => v) : Object.fromEntries(said);
}
