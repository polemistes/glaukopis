/**
 * Every project on this computer brought into the shape of this version,
 * once, at the start of the first window: what opening a project does
 * (`project/model/migrate.ts`), done for those that are not opened too, so
 * that none is left in the shape of an earlier version; and what no opening
 * does, for those that cannot be opened before it is done
 * (`project/model/earlier/shaping.ts`). The project as it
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
 * Where this computer is synchronized with others, what they have sent is
 * waited for before anything is converted, so that it is converted too; the
 * writer may go on without it.
 *
 * Those that could not be read or converted are named when the rest is
 * done, and the writer tries them again or goes on: they stay as they were,
 * and are tried again when they are opened (`projects.svelte.ts`).
 *
 * Nothing is asked or said where no project is of an earlier version. The
 * pass is marked done in the settings of this computer when it is over.
 */

import {
  projectAppend,
  projectKeepVersion,
  projectList,
  projectLoad,
  type ProjectInfo,
} from '$lib/api/projects';
import { shapingOf, type Shaping } from '$lib/project/model/earlier/shaping';
import { openProjects } from '$lib/opened/open-projects.svelte';
import { projects } from '$lib/projects/projects.svelte';
import { settings } from '$lib/state/settings.svelte';
import { sync } from '$lib/sync/sync.svelte';

/**
 * The pass of this version: a later one with a pass of its own raises it. The second came with what brings forward the
 * captions and numbers of earlier versions (`project/model/earlier/`): a computer that v0.3.3 marked with the first is gone
 * through once more. The third came with the form that every document says (`project/model/form.ts`).
 */
export const SHAPED = 3;

/** What the pass shows of itself, in the window that has nothing else in it yet. */
export type ShapingNow =
  /** The projects are being looked through. */
  | { kind: 'looking' }
  /** So many are of an earlier version: converted where the answer is yes, and the program left where it is no. */
  | { kind: 'asking'; count: number; answer: (convert: boolean) => void }
  /** What the writer's other computers have sent is waited for; `goOn` converts without it. */
  | { kind: 'waiting'; goOn: () => void }
  /** They are being converted. */
  | { kind: 'converting'; done: number; count: number }
  /** These could not be: tried again where the answer is yes, and left as they were where it is no. */
  | { kind: 'failed'; names: string[]; answer: (again: boolean) => void };

/** Lets the window draw and answer between one project and the next. */
const pause = () => new Promise<void>((done) => setTimeout(done));

/** Reads a project from the disk and says what would bring it into shape; nothing for one that is open, which was brought into shape as it was opened. */
async function shapingOnDisk(info: ProjectInfo): Promise<Shaping | null> {
  if (openProjects.get(info.id)) return null;
  await projects.closed(info.id);
  const loaded = await projectLoad(info.id);
  return shapingOf(info.name, loaded.state, loaded.updates);
}

/** The projects of an earlier version, and those that could not be read. Nothing is written while they are looked through. */
async function lookedThrough(): Promise<{ old: ProjectInfo[]; failed: ProjectInfo[] }> {
  const old: ProjectInfo[] = [];
  const failed: ProjectInfo[] = [];
  for (const info of await projectList()) {
    try {
      if (await shapingOnDisk(info)) old.push(info);
    } catch (error) {
      cannot(info, error);
      failed.push(info);
    }
  }
  return { old, failed };
}

const cannot = (info: ProjectInfo, error: unknown) =>
  console.error(`the project ${info.id} could not be brought into shape`, error);

/** Waits for a round of the synchronization, or until the writer goes on without it. Whether there was one to wait for. */
async function waitedForOthers(show: (now: ShapingNow) => void): Promise<boolean> {
  await sync.follow().catch(() => {});
  if (sync.roundReached) return false;
  await Promise.race([
    sync.untilRoundReached(),
    new Promise<void>((goOn) => show({ kind: 'waiting', goOn })),
  ]);
  return true;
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
  if (settings.value.projectsShaped >= SHAPED) return true;
  // Where the program is left, the question stays until the window is gone.
  let leaving = false;
  let isAsked = false;
  try {
    show({ kind: 'looking' });
    let found = await lookedThrough();
    if (found.old.length && (await waitedForOthers(show))) {
      show({ kind: 'looking' });
      found = await lookedThrough();
    }
    for (;;) {
      const { old, failed } = found;
      const count = old.length;
      if (count && !isAsked) {
        isAsked = await new Promise<boolean>((answer) => show({ kind: 'asking', count, answer }));
        if (!isAsked) {
          leaving = true;
          return false;
        }
      }
      let done = 0;
      if (count) show({ kind: 'converting', done, count });
      for (const info of old) {
        try {
          const shaping = await shapingOnDisk(info);
          if (shaping) {
            await projectKeepVersion(info.id, shaping.before);
            await projectAppend(info.id, shaping.change, true, Date.now(), true);
          }
        } catch (error) {
          cannot(info, error);
          failed.push(info);
        }
        show({ kind: 'converting', done: ++done, count });
        await pause();
      }
      if (!failed.length) break;
      const names = failed.map(({ name }) => name);
      if (!(await new Promise<boolean>((answer) => show({ kind: 'failed', names, answer })))) break;
      show({ kind: 'looking' });
      found = await lookedThrough();
    }
    settings.set('projectsShaped', SHAPED);
    return true;
  } catch (error) {
    // The list of them could not be read: it is tried again at the next start.
    console.warn('the projects were not brought into shape: they could not be listed', error);
    return true;
  } finally {
    if (!leaving) show(null);
  }
}
