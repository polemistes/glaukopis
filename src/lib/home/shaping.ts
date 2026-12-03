/**
 * Every project on this computer brought into the shape of this version,
 * once, at the start of the first window: what opening a project does
 * (`project/model/migrate.ts`), done for those that are not opened too, so
 * that none is left in the shape of an earlier version. The project as it
 * stood is kept first among its earlier versions; the change is written
 * into its log as the application's own, which the writer did not write.
 *
 * Nothing is said where nothing was brought into shape. The pass is marked
 * done in the settings of this computer once every project was read; one
 * that could not be is tried again at the next start.
 */

import * as Y from 'yjs';
import { projectAppend, projectKeepVersion, projectList, projectLoad } from '$lib/api/projects';
import { FORM, formOfStored } from '$lib/editor/form';
import { newTextLanguage, t, term } from '$lib/i18n';
import { openProjects } from '$lib/project/open-projects.svelte';
import { migrate, needsMigration } from '$lib/project/model/migrate';
import { projects } from '$lib/state/projects.svelte';
import { settings } from '$lib/state/settings.svelte';
import { toasts } from '$lib/ui/toast.svelte';

/** The pass of this version: a later one with a pass of its own raises it. */
export const SHAPED = 1;

/** What bringing a project into shape writes: the document as it stood, and the change. */
export interface Shaping {
  before: Uint8Array;
  change: Uint8Array;
}

/**
 * What brings a project, as the disk keeps it, into shape; null for one in
 * shape, one with nothing in it (new, or joined and not yet fetched), and
 * one of a later form of the texts, which this version does not touch.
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
    if (!needsMigration(doc)) return null;
    const before = Y.encodeStateAsUpdate(doc);
    const vector = Y.encodeStateVector(doc);
    doc.transact(() => migrate(doc, name, newTextLanguage(), term));
    return { before, change: Y.encodeStateAsUpdate(doc, vector) };
  } finally {
    doc.destroy();
  }
}

/** Lets the window draw and answer between one project and the next. */
const pause = () => new Promise<void>((done) => setTimeout(done));

/** Brings every project that is not open into shape, unless this computer has done so already. */
export async function bringProjectsIntoShape(): Promise<void> {
  if (settings.value.projectsShaped >= SHAPED) return;
  let brought = 0;
  let failed = 0;
  let list;
  try {
    list = await projectList();
  } catch (error) {
    console.warn('the projects were not brought into shape: they could not be listed', error);
    return;
  }
  for (const info of list) {
    // An open project was brought into shape as it was opened.
    if (openProjects.get(info.id)) continue;
    try {
      await projects.closed(info.id);
      const loaded = await projectLoad(info.id);
      const shaping = shapingOf(info.name, loaded.state, loaded.updates);
      if (shaping && !openProjects.get(info.id)) {
        await projectKeepVersion(info.id, shaping.before);
        await projectAppend(info.id, shaping.change, true, Date.now(), true);
        brought++;
      }
    } catch (error) {
      failed++;
      console.error(`the project ${info.id} could not be brought into shape`, error);
    }
    await pause();
  }
  if (brought) toasts.show({ kind: 'ok', message: t('project-shaped', { count: brought }) }, 10000);
  if (failed)
    toasts.show({ kind: 'error', message: t('project-shaped-failed', { count: failed }) }, 12000);
  else settings.set('projectsShaped', SHAPED);
}
