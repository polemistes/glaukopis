/**
 * Every project on this computer brought into the shape of this version,
 * once, at the start of the first window: what opening a project does
 * (`project/model/migrate.ts`), done for those that are not opened too, so
 * that none is left in the shape of an earlier version. The project as it
 * stood is kept first among its earlier versions; the change is written
 * into its log as the application's own, which the writer did not write.
 *
 * It is asked first (the owner's word, 2026-12-03): the projects are looked
 * through before the window shows anything or goes to the place it was left
 * at, and nothing is written; where any is of an earlier version, the
 * writer is told how many and chooses to convert them or to leave the
 * program, which then ends with nothing written. Converting is shown as it
 * goes, and nothing is said after it.
 *
 * Nothing is asked or said where no project is of an earlier version. The
 * pass is marked done in the settings of this computer once every project
 * was read; one that could not be is said, and tried again at the next start.
 *
 * The document types of the writer's own that an earlier version kept on this
 * computer are read first, by every first window, whether the pass is done or
 * not (`readTypesBefore`): a document that says one is given the type nearest
 * to it, here and where it is opened later.
 */

import * as Y from 'yjs';
import {
  projectAppend,
  projectKeepVersion,
  projectList,
  projectLoad,
  type ProjectInfo,
} from '$lib/api/projects';
import { templatesBefore } from '$lib/api/templates';
import { FORM, formOfStored } from '$lib/editor/form';
import { newTextLanguage, t, term } from '$lib/i18n';
import { openProjects } from '$lib/project/open-projects.svelte';
import { migrate, needsMigration } from '$lib/project/model/migrate';
import { knowTypesBefore, typesBefore } from '$lib/project/model/types-before';
import { projects } from '$lib/state/projects.svelte';
import { settings } from '$lib/state/settings.svelte';
import { toasts } from '$lib/ui/toast.svelte';

/**
 * The pass of this version: a later one with a pass of its own raises it. The
 * second came with the typesetting made anew, which lets go of how documents
 * were made to look and of the writer's own document types.
 */
export const SHAPED = 2;

/** What the pass shows of itself, in the window that has nothing else in it yet. */
export type ShapingNow =
  /** The projects are being looked through. */
  | { kind: 'looking' }
  /** So many are of an earlier version: converted where the answer is yes, and the program left where it is no. */
  | { kind: 'asking'; count: number; answer: (convert: boolean) => void }
  /** They are being converted. */
  | { kind: 'converting'; done: number; count: number };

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
    const types = typesBefore();
    if (!needsMigration(doc, types)) return null;
    const before = Y.encodeStateAsUpdate(doc);
    const vector = Y.encodeStateVector(doc);
    doc.transact(() => migrate(doc, name, newTextLanguage(), term, undefined, types));
    return { before, change: Y.encodeStateAsUpdate(doc, vector) };
  } finally {
    doc.destroy();
  }
}

/** The reading of the types of before, once in a window. */
let reading: Promise<void> | null = null;

/**
 * Reads the document types of the writer's own that an earlier version kept on
 * this computer, with the type nearest to each, once: what a project that says
 * one is brought into shape with (`project/model/types-before.ts`). The type
 * new documents are given, where the settings name one of them, is the
 * nearest too. What cannot be read is passed over.
 */
export function readTypesBefore(): Promise<void> {
  reading ??= (async () => {
    try {
      const before = await templatesBefore();
      knowTypesBefore(before);
      const usual = settings.value.defaultTemplate;
      if (usual && Object.hasOwn(before, usual))
        settings.set('defaultTemplate', before[usual].type);
    } catch (error) {
      console.warn('the document types of an earlier version could not be read', error);
    }
  })();
  return reading;
}

/** Lets the window draw and answer between one project and the next. */
const pause = () => new Promise<void>((done) => setTimeout(done));

/** Reads a project from the disk and says what would bring it into shape; nothing for one that is open, which was brought into shape as it was opened. */
async function shapingOnDisk(info: ProjectInfo): Promise<Shaping | null> {
  if (openProjects.get(info.id)) return null;
  await projects.closed(info.id);
  const loaded = await projectLoad(info.id);
  return shapingOf(info.name, loaded.state, loaded.updates);
}

/**
 * Brings every project that is not open into shape, unless this computer
 * has done so already: looks through them, asks where any is of an earlier
 * version, and converts them where the answer is yes. `show` is told what
 * to show of it, and nothing once it is over. Gives whether the window goes
 * on: not where the writer chose to leave the program, and then the
 * question is left standing.
 */
export async function bringProjectsIntoShape(
  show: (now: ShapingNow | null) => void,
): Promise<boolean> {
  await readTypesBefore();
  if (settings.value.projectsShaped >= SHAPED) return true;
  show({ kind: 'looking' });
  // Where the program is left, the question stays until the window is gone.
  let leaving = false;
  try {
    let list;
    try {
      list = await projectList();
    } catch (error) {
      console.warn('the projects were not brought into shape: they could not be listed', error);
      return true;
    }
    let failed = 0;
    const cannot = (info: ProjectInfo, error: unknown) => {
      failed++;
      console.error(`the project ${info.id} could not be brought into shape`, error);
    };
    // Nothing is written while they are looked through.
    const old: ProjectInfo[] = [];
    for (const info of list) {
      try {
        if (await shapingOnDisk(info)) old.push(info);
      } catch (error) {
        cannot(info, error);
      }
    }
    if (old.length) {
      const count = old.length;
      const convert = await new Promise<boolean>((answer) =>
        show({ kind: 'asking', count, answer }),
      );
      if (!convert) {
        leaving = true;
        return false;
      }
      let done = 0;
      show({ kind: 'converting', done, count });
      for (const info of old) {
        try {
          const shaping = await shapingOnDisk(info);
          if (shaping) {
            await projectKeepVersion(info.id, shaping.before);
            await projectAppend(info.id, shaping.change, true, Date.now(), true);
          }
        } catch (error) {
          cannot(info, error);
        }
        show({ kind: 'converting', done: ++done, count });
        await pause();
      }
    }
    if (failed)
      toasts.show({ kind: 'error', message: t('project-shaped-failed', { count: failed }) }, 12000);
    else settings.set('projectsShaped', SHAPED);
    return true;
  } finally {
    if (!leaving) show(null);
  }
}
