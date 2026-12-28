/**
 * What is stored of a project of an earlier version, brought into the shape of this one: what opening it does
 * (`migrate.ts`), and before that what an earlier version wrote otherwise (`earlier.ts`). Nothing is written here: it is told
 * what is to be written, and how the document stood.
 */

import * as Y from 'yjs';
import { newTextLanguage, term } from '$lib/i18n';
import { FORM, formOfStored } from '../form';
import { migrate, needsMigration } from '../migrate';
import { bringInto, isEarlier } from './earlier';

/** What bringing a project into shape writes: the document as it stood, and the change. */
export interface Shaping {
  before: Uint8Array;
  change: Uint8Array;
}

/**
 * What brings a project, as the disk keeps it, into shape; null for one in
 * shape, one with nothing in it (new, or joined and not yet fetched), and
 * one of a later form of the texts, which this version does not touch. What
 * an earlier version wrote otherwise is brought forward first
 * (`earlier.ts`). Fails where what comes of it would not
 * hold all that the project holds, so that nothing of it is written.
 */
export function shapingOf(
  name: string,
  state: Uint8Array | null,
  updates: Uint8Array[],
): Shaping | null {
  if (formOfStored(state, updates) > FORM) return null;
  const doc = new Y.Doc();
  try {
    if (state) Y.applyUpdate(doc, state);
    for (const update of updates) {
      try {
        Y.applyUpdate(doc, update);
      } catch {
        // A change that cannot be applied is left, as when the project is opened.
      }
    }
    if (doc.getMap('nodes').size === 0 && doc.getMap('maps').size === 0) return null;
    if (!needsMigration(doc) && !isEarlier(doc)) return null;
    const before = Y.encodeStateAsUpdate(doc);
    const vector = Y.encodeStateVector(doc);
    bringInto(doc, () => migrate(doc, name, newTextLanguage(), term), term);
    return { before, change: Y.encodeStateAsUpdate(doc, vector) };
  } finally {
    doc.destroy();
  }
}
