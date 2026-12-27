/**
 * A surface open in the window, as a `Project` (the plan
 * `docs/plans/the-inbox-and-surfaces.md`, stage 2): a surface is a document
 * of a project's shape, and is read, written and saved by the project's own
 * code, as the tree of Snippets is (`notebook/tree/open.svelte.ts`), without
 * what is Snippets' own. It is read from disk once; what is written in it
 * is appended to its log and its whole saved now and then; what another
 * window writes into it, or a round of the synchronization brings, comes to
 * it. It is no project of the list (`markUnlisted`): what is carried out of
 * it says it came from no project. No readable copy of it is written.
 *
 * A surface is open while something holds it, the view that shows it or a
 * drop that writes on it, and each surface is open once however many hold
 * it. When the last lets it go it is closed a moment after, which writes
 * what was not yet written, as a project is let go; asked for again within
 * that moment, it is the one still open. One that cannot be written stays
 * open until it can.
 */

import { onSurfaceUpdate, surfaceAppend, surfaceLoad, surfaceSaveState } from '$lib/api/surfaces';
import { FORM, formOfStored, LaterForm } from '$lib/project/model/form';
import { t } from '$lib/i18n';
import { markUnlisted, mayGo } from '$lib/projects/elsewhere';
import { Project } from '$lib/project/model/project.svelte';
import { surfaces } from '$lib/projects/surfaces.svelte';

/** How long a surface that nothing holds stays open, in case it is asked for again. */
export const LET_GO_AFTER = 2000;

/** A surface held open: its tree, and what lets it go. */
export interface HeldSurface {
  project: Project;
  /** Lets it go: it is closed a moment after the last that held it has. */
  release(): void;
}

interface Open {
  project: Project;
  /** How many hold it. */
  holders: number;
  /** What closes it, where nothing holds it. */
  idle?: ReturnType<typeof setTimeout>;
}

/** The surfaces open in this window, by id; those being read, and those being closed until they are on disk. */
const open = new Map<string, Open>();
const opening = new Map<string, Promise<Open>>();
const closing = new Map<string, Promise<void>>();

/** What came for a surface while it was being read: applied once it is. */
const heard = new Map<string, Uint8Array[]>();
let listening: Promise<unknown> | null = null;

/** What another window wrote into a surface, or a round of the synchronization brought, comes to it where it is open here. */
function fromElsewhere(id: string, update: Uint8Array) {
  const there = open.get(id);
  if (there) there.project.applyFromWindow(update);
  else heard.get(id)?.push(update);
}

/** Reads a surface from disk and makes its tree. */
async function read(id: string): Promise<Open> {
  // It listens before it reads: what comes meanwhile is kept, and applied once it is read.
  heard.set(id, []);
  listening ??= onSurfaceUpdate(fromElsewhere).catch((error) =>
    console.warn('the changes of other windows to the surfaces are not heard', error),
  );
  await listening;
  try {
    const loaded = await surfaceLoad(id);
    // One of a later form of the texts is not opened: this version would take out of it what it does not know.
    if (formOfStored(loaded.state, loaded.updates) > FORM) throw new LaterForm(t('surfaces-later'));
    const project = new Project({
      append: (update, _here, time) => surfaceAppend(id, update, time),
      saveState: async (state, summary) => {
        surfaces.put(await surfaceSaveState(id, state, summary.name ?? null));
      },
    });
    project.load(loaded.state, loaded.updates);
    for (const update of heard.get(id) ?? []) project.applyFromWindow(update);
    markUnlisted(project);
    // A new surface begins with its top element, which is the surface and has its name.
    project.begin(loaded.info.name);
    project.undoManager.clear();
    const now: Open = { project, holders: 0 };
    open.set(id, now);
    return now;
  } finally {
    heard.delete(id);
  }
}

/** The surface open here, read where it is not: the same reading for all who ask while it is read. */
function opened(id: string): Promise<Open> {
  const there = open.get(id);
  if (there) return Promise.resolve(there);
  let reading = opening.get(id);
  if (!reading) {
    reading = (async () => {
      // One that is being closed is read when what was written in it is on disk.
      await closing.get(id);
      return read(id);
    })().finally(() => opening.delete(id));
    opening.set(id, reading);
  }
  return reading;
}

/** Closes a surface that nothing holds, a moment from now. */
function letGoSoon(id: string, now: Open) {
  clearTimeout(now.idle);
  if (now.holders > 0) return;
  const idle = setTimeout(async () => {
    // Not where it was asked for again while it was being written.
    const asked = () => now.holders > 0 || now.idle !== idle || open.get(id) !== now;
    if (await mayGo(now.project, asked)) void letGo(id, now);
  }, LET_GO_AFTER);
  now.idle = idle;
}

/** Closes a surface: what was written in it is on disk when this is done. */
function letGo(id: string, now: Open): Promise<void> {
  clearTimeout(now.idle);
  if (open.get(id) === now) open.delete(id);
  const done = now.project
    .close()
    .catch((error) => console.error('a surface could not be written as it was closed', error))
    .finally(() => {
      if (closing.get(id) === done) closing.delete(id);
    });
  closing.set(id, done);
  return done;
}

/**
 * Opens a surface, or takes the one that is open, and holds it open until
 * it is released: for the view that shows it, and for whatever writes on
 * it over more than a moment.
 */
export async function holdSurface(id: string): Promise<HeldSurface> {
  return hold(id, await opened(id));
}

/** Holds a surface that is open. */
function hold(id: string, now: Open): HeldSurface {
  now.holders++;
  clearTimeout(now.idle);
  let released = false;
  return {
    project: now.project,
    release() {
      if (released) return;
      released = true;
      now.holders--;
      if (open.get(id) === now) letGoSoon(id, now);
    },
  };
}

/**
 * Holds the surface open whose tree this is: for the view that has the tree
 * alone, while it writes on it over more than a moment. The view may be left
 * meanwhile. Nothing, where the tree is no surface that is open here.
 */
export function holdTree(project: Project): HeldSurface | null {
  for (const [id, now] of open) if (now.project === project) return hold(id, now);
  return null;
}

/**
 * The open tree of a surface, by its id, opened where it is not: for a drop
 * onto a surface that is not shown, which writes on it at once. Nothing is
 * to be released: one that nothing holds is closed, and written, a moment
 * after it was last asked for.
 */
export async function surfaceProject(id: string): Promise<Project> {
  const now = await opened(id);
  letGoSoon(id, now);
  return now.project;
}

/** The tree of a surface where it is open here; none where it is not. */
export function openedSurface(id: string): Project | undefined {
  return open.get(id)?.project;
}

/**
 * Closes a surface now, whoever holds it, and gives when what was written
 * in it is on disk: before it goes to the trash. One that is not open is
 * closed already; one being read is closed once it is.
 */
export async function closeSurface(id: string): Promise<void> {
  const reading = opening.get(id);
  if (reading) await reading.catch(() => {});
  const now = open.get(id);
  // Where what was written in it cannot be put on disk, it is not closed, and this fails.
  await now?.project.written();
  if (now) await letGo(id, now);
  else await closing.get(id);
}

/**
 * Names a surface: its name is that of its top element, and the list's
 * copy of it is written at each save. So the copy is written first, which
 * shows the name in the list at once and refuses a name that will not do,
 * and then the element is named, in the surface as it is open here or
 * opened for it. As a project is named (`projects/changes/changes.ts`).
 */
export async function nameSurface(id: string, name: string) {
  await surfaces.rename(id, name);
  const held = await holdSurface(id);
  try {
    held.project.setName(name);
    await held.project.flush();
  } finally {
    held.release();
  }
}
