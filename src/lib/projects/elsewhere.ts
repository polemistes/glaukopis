/**
 * Projects other than the one being written in: those open in the view,
 * side by side, and those that are not open, opened to be
 * written in and let go when what was written is on disk, for elements
 * sent or moved to them. A project open in the view is never
 * opened a second time from disk: what is written in it is written in the
 * one that is open.
 */

import { t } from '$lib/i18n';
import { notifyError } from '$lib/ui/toast.svelte';
import { openProject, projects } from './projects.svelte';
import { router } from '$lib/state/router.svelte';
import { makePortable, portable, type Place, type Portable } from './portable';
import { changed, takeBack, type WayBack } from './way-back';
import type { Project } from '$lib/project/model/project.svelte';
import { topmost } from '$lib/project/model/tree';
import { PROJECT } from '$lib/project/model/types';

export interface Elsewhere {
  project: Project;
  /**
   * Lets it go, whatever became of what was written in it: who writes in it
   * asks first whether that is on disk, and tells the writer where it is not.
   */
  close(): Promise<void>;
  /** The project is open in the view: what is written in it is a step its undo takes back, and it stays open. */
  here?: boolean;
}

/** The projects open in the view, by id. */
const open = new Map<string, Project>();
/** The ids of those opened here that are not in the view: see `openElsewhere`. */
const opened = new WeakMap<Project, string>();

/** A project is open in the view. */
export function openHere(id: string, project: Project) {
  open.set(id, project);
}

/** Those who wait for a project open in the view to be closed: see `goneHere`. */
const waiting = new Map<string, Set<() => void>>();

/** Those who are told of a project that is closed, while it can still be read. */
const closing = new Set<(project: Project) => void>();

/** Has a project in the view be read once more as it is closed: for what was cut in it, which is pasted after. */
export function asProjectCloses(read: (project: Project) => void) {
  closing.add(read);
}

/** A project open in the view is closed; another opened since under the same id is left. */
export function closedHere(id: string, project?: Project) {
  const there = open.get(id);
  if (project && there !== project) return;
  if (there && !there.closed) for (const read of closing) read(there);
  open.delete(id);
  for (const told of waiting.get(id) ?? []) told();
  waiting.delete(id);
}

/** What closes the sides of the window that show a project, while the window has sides: see `closeHere`. */
let closer: ((id: string) => void) | null = null;

/** The window says what closes the sides that show a project; null while it has no sides. */
export function closesHere(close: ((id: string) => void) | null) {
  closer = close;
}

/**
 * Closes the sides that show a project, as Close in the list does, so that
 * it is let go and `goneHere` says when it is: for a project that goes to
 * the trash. Whether anything could: nothing, where the window
 * has no sides.
 */
export function closeHere(id: string): boolean {
  if (!closer) return false;
  closer(id);
  return true;
}

/**
 * When the project of that id is no longer open in the view: at once where
 * it is not. Whether it was let go within `ms`, so that what waits for it
 * never waits for ever.
 */
export function goneHere(id: string, ms: number): Promise<boolean> {
  if (!open.has(id)) return Promise.resolve(true);
  return new Promise((resolve) => {
    const told = () => {
      clearTimeout(timer);
      resolve(true);
    };
    const timer = setTimeout(() => {
      waiting.get(id)?.delete(told);
      resolve(!open.has(id));
    }, ms);
    let those = waiting.get(id);
    if (!those) waiting.set(id, (those = new Set()));
    those.add(told);
  });
}

/** The project of that id, where it is open in the view. */
export function openedHere(id: string): Project | undefined {
  return open.get(id);
}

/** How long a project that could not be written waits before it is tried again, where nothing shows it. */
export const TRY_AGAIN = 10_000;

/**
 * Waits until what was written in a project that was shown is on disk, so
 * that it can be closed with nothing lost, and gives whether it may be: not
 * where `shown` says that it is shown again. Where it cannot be written, the
 * writer is told, once; it stays open meanwhile, and is tried again.
 */
export async function mayGo(project: Project, shown: () => boolean): Promise<boolean> {
  let told = false;
  while (project.unwritten && !shown()) {
    try {
      await project.written();
    } catch (error) {
      const name = project.name || t('project-untitled');
      if (!told) notifyError(t('project-kept-open', { name }), error);
      told = true;
      await new Promise((resolve) => setTimeout(resolve, TRY_AGAIN));
    }
  }
  return !shown();
}

/**
 * Trees opened by the project's code that are no project of the list:
 * Snippets. What is carried out of one says it came from no
 * project, and what is made in one remembers the project it came from.
 */
const unlisted = new WeakSet<Project>();

/** A tree is no project of the list: Snippets. */
export function markUnlisted(project: Project) {
  unlisted.add(project);
}

/** Whether a tree is no project of the list. */
export function isUnlisted(project: Project): boolean {
  return unlisted.has(project);
}

/** The id of a project open in the view; none for one that is not. */
export function idOf(project: Project): string | null {
  for (const [id, p] of open) if (p === project) return id;
  return null;
}

/** The id of the project in view, also while a list beside it has the focus; else the one the route names. */
export function routeProjectId(): string | null {
  const route = router.route;
  return route.view === 'project' ? route.project : (router.inView?.project ?? null);
}

/**
 * The id of a project: as it is open in the view, else as the route names
 * it, since a project being opened is named by the route before it is
 * among those open. Without a project, the route's alone.
 */
export function openProjectId(project?: Project): string | null {
  if (project && unlisted.has(project)) return null;
  return (project && idOf(project)) ?? routeProjectId();
}

const here = (id: string): Elsewhere => ({
  project: open.get(id)!,
  close: async () => {},
  here: true,
});

/** Opens a project to be read or written in, or gives the one that is open in the view. What reads it from disk waits until it is let go. */
export async function openElsewhere(id: string): Promise<Elsewhere> {
  if (open.has(id)) return here(id);
  // A project that is being closed is opened when what was written in it is on disk, and one that is being
  // opened for the view is written in there.
  const done = await projects.turn(id);
  if (open.has(id)) {
    done();
    return here(id);
  }
  // It is opened only to be written in: not the project last opened.
  const last = projects.lastOpened;
  try {
    const { project } = await openProject(id);
    opened.set(project, id);
    return { project, close: () => project.close(true).finally(done), here: false };
  } catch (error) {
    done();
    throw error;
  } finally {
    projects.lastOpened = last;
  }
}

/**
 * Writes in a project that is not open: opens it, does what is to be done,
 * makes sure it is on disk, and lets it go. Fails where it could not be written.
 * In a project open in the view, what is done is one step its undo takes
 * back. What is to be done may take its time: it is waited for.
 */
export async function writeElsewhere<T>(
  id: string,
  what: (project: Project) => T | Promise<T>,
): Promise<T> {
  const there = await openElsewhere(id);
  if (there.here) {
    there.project.checkpoint();
    const result = await what(there.project);
    there.project.checkpoint();
    return result;
  }
  try {
    const result = await what(there.project);
    there.project.undoManager.clear();
    await there.project.written();
    return result;
  } finally {
    await there.close();
  }
}

/**
 * Reads a project, open in the view or not: one that is not open is opened
 * for it and let go, with nothing written. What reads it from disk
 * meanwhile waits.
 */
export async function readElsewhere<T>(id: string, what: (project: Project) => T): Promise<T> {
  const there = await openElsewhere(id);
  if (there.here) return what(there.project);
  try {
    return what(there.project);
  } finally {
    await there.close();
  }
}

/**
 * Carries elements, each with all under it, from one project open in the
 * view to another, as a drop from one pane onto the other does: they are
 * made there through the form another project can take, in one step undo
 * takes back there; where `index` is given they stand at that place among
 * what is under the element they go to. A move then removes them from the
 * project they came from; the two steps are one: undone, or done again, in
 * either project, they are in the other as well, so that nothing is lost
 * between them. A copy remembers the project it was copied from; what is
 * moved does not, and keeps what it remembered. Returns the ids of the
 * topmost of what was made.
 */
export function carryAcross(
  from: Project,
  ids: string[],
  to: Project,
  place: Place & { index?: number },
  move: boolean,
): string[] {
  const going = topmost(
    from.tree(),
    ids.filter((id) => id !== PROJECT && from.node(id)),
  );
  // A copy remembers the project it was copied from; what is moved keeps what it remembered, and no more.
  const carried = portable(from, going, move ? null : openProjectId(from));
  return carryCarried(from, going, carried, to, place, move);
}

/**
 * Makes what was carried of `going`, the topmost elements of `from`, in
 * another tree open in the view, as `carryAcross` does: for a carrying
 * whose portable form is made ready first, as what goes into Snippets is
 * given the time it was collected.
 */
export function carryCarried(
  from: Project,
  going: string[],
  carried: Portable,
  to: Project,
  place: Place & { index?: number },
  move: boolean,
): string[] {
  const made = makeCarried(carried, to, place, move);
  if (move && made.length) removeCarried(to, lastStep(to), from, going);
  return made;
}

/** Makes what was carried in a tree, in one step that undo takes back there, and removes nothing: see `carryCarried`. */
export function makeCarried(
  carried: Portable,
  to: Project,
  place: Place & { index?: number },
  move: boolean,
): string[] {
  if (!carried.elements.length || !to.node(place.under)) return [];
  // What is moved is not a copy of anything: it says of no project that it was copied from it.
  if (move && carried.came) carried = { ...carried, came: undefined };
  to.checkpoint();
  let made = makePortable(
    to,
    carried,
    { under: place.under, pos: place.pos, keepFolded: place.keepFolded },
    openProjectId(to),
    { moved: move },
  );
  if (made.length && place.index !== undefined) {
    made = to.move(made, place.under, place.index, { pos: null, keepFolded: place.keepFolded });
  }
  to.checkpoint();
  return made;
}

/** A step of undo, as a project's undo keeps it. */
type Step = NonNullable<ReturnType<typeof lastStep>>;

/** The step last done in a project: to be paired with one done in another. */
export function lastStep(p: Project) {
  return p.undoManager.undoStack.at(-1);
}

/**
 * Elements that were moved from one project to another: made in the one and
 * taken out of the other. Whatever is undone and done again in either, they
 * are in one of the two at least, also where the one they came from has been
 * written in, closed or opened anew since.
 */
export interface Move {
  /** The project they went to, as it was open then, and the one they came from. A project is not held in memory by them. */
  to: WeakRef<Project>;
  from: WeakRef<Project> | null;
  /** The id of the project they came from. */
  fromId: string | null;
  /** The topmost of them, by their ids there. */
  ids: string[];
  /** What they were as they were made in the other: they are taken away only while they are that. */
  as: string;
  /** How they are given back where they came from, once they were taken away there. */
  back: WayBack | null;
  /** Whether they are where they went, and whether they are where they came from. */
  there: boolean;
  here: boolean;
  /** What is being done of it in a project that is not open, one after the other. */
  doing: Promise<void>;
}

/** Marks a step of undo that is the one half of a move. */
const MOVED = 'moved';
const followed = new WeakSet<Project>();

/** What elements are, each with all under it, as words that are the same wherever they are read. */
export function saidOf({ elements, links }: Portable): string {
  const flat = (value: unknown) =>
    JSON.stringify(value, (_key, v) =>
      v && typeof v === 'object' && !Array.isArray(v)
        ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)))
        : v,
    );
  return flat([elements, links.map(flat).sort()]);
}

/** A project as it was open, where it is open yet. */
function still(project: WeakRef<Project> | null): Project | undefined {
  const p = project?.deref();
  return p && !p.closed ? p : undefined;
}

/** The project the elements came from, as it is open here now; none where it is not. */
const openNow = (move: Move): Project | undefined =>
  still(move.from) ?? (move.fromId ? open.get(move.fromId) : undefined);

/** Takes the elements away where they came from, where they are what was made of them: written in since, they stay. */
function takeOut(move: Move, p: Project) {
  // Deleted there already: nothing is to be taken away, nor given back.
  if (!move.ids.some((id) => p.node(id))) move.here = false;
  if (!move.here || saidOf(portable(p, move.ids)) !== move.as) return;
  p.checkpoint();
  const before = lastStep(p);
  move.back = changed(p, () => p.remove(move.ids));
  move.here = false;
  p.checkpoint();
  const step = lastStep(p);
  if (!step || step === before) return;
  step.meta.set(MOVED, move);
  follow(p);
}

/** Does something of a move in the project the elements came from, which is not open, after what is being done there. */
function inClosed(move: Move, id: string, what: (p: Project) => void): Promise<void> {
  const done = move.doing.then(() => writeElsewhere(id, what));
  move.doing = done.catch(() => {});
  return done;
}

/**
 * Removes from a project the elements just made in another from them, in
 * `made`, the step that made them there; the two steps are one, as for a drag
 * from one pane onto the other, so that undone in either project the
 * elements are back in the other. For cut and paste, and for *Move to*, as
 * for a drag. Where nothing was there to be removed, there is nothing to pair.
 */
export function removeCarried(
  to: Project,
  made: Step | undefined,
  from: Project,
  ids: string[],
): Move {
  const move = moveOf(to, made, ids, saidOf(portable(from, ids)));
  // One that was opened for this alone is closed after, and opened anew where it is asked for.
  move.fromId = idOf(from) ?? opened.get(from) ?? null;
  if (!opened.has(from)) move.from = new WeakRef(from);
  takeOut(move, from);
  return move;
}

/**
 * As `removeCarried`, from a project that is not open. `as` is what the
 * elements were as they were made in the other (`saidOf`). Fails where they
 * could not be taken away, or are not that any more, which is no error to
 * tell more of: then they are in both.
 */
export async function removeCarriedElsewhere(
  to: Project,
  made: Step | undefined,
  fromId: string,
  ids: string[],
  as: string,
): Promise<void> {
  const move = moveOf(to, made, ids, as);
  move.fromId = fromId;
  await takeAgain(move);
  if (move.there && move.here) throw new Error('');
}

function moveOf(to: Project, made: Step | undefined, ids: string[], as: string): Move {
  const move: Move = {
    to: new WeakRef(to),
    from: null,
    fromId: null,
    ids,
    as,
    back: null,
    there: true,
    here: true,
    doing: Promise.resolve(),
  };
  made?.meta.set(MOVED, move);
  if (made) follow(to);
  return move;
}

/** The elements are where they went, and are to be taken away where they came from. */
async function takeAgain(move: Move): Promise<void> {
  if (!move.here) return;
  const p = openNow(move);
  if (p?.undoManager.redoStack.at(-1)?.meta.get(MOVED) === move) p.redo();
  else if (p) takeOut(move, p);
  else if (move.fromId)
    await inClosed(move, move.fromId, (there) => {
      // Undone where they went, before it came to this.
      if (move.there) takeOut(move, there);
    });
}

/** The elements are gone where they went, and are to be given back where they came from. */
async function giveBack(move: Move): Promise<void> {
  const back = move.back;
  if (move.here || !back) return;
  move.here = true;
  const p = openNow(move);
  if (p && lastStep(p)?.meta.get(MOVED) === move) p.undo();
  else if (p) takeBack(p, back);
  else if (move.fromId)
    await inClosed(move, move.fromId, (there) => takeBack(there, back)).catch((error) => {
      move.here = false;
      throw error;
    });
}

/**
 * Takes a move back where the elements are taken out of the project they
 * went to by whoever asks: they are back where they came from, as they were
 * there, when this is done.
 */
export async function takeMoveBack(move: Move): Promise<void> {
  await move.doing;
  move.there = false;
  await giveBack(move);
}

/** Where the last step of a project's undo, or of its redo, is of a move, the other project follows. */
function follow(p: Project) {
  if (followed.has(p)) return;
  followed.add(p);
  const um = p.undoManager;
  um.on('stack-item-popped', ({ stackItem, type }) => {
    const move = stackItem.meta.get(MOVED) as Move | undefined;
    if (!move) return;
    // The step that takes its place on the other stack is of the move as well.
    const instead = (type === 'undo' ? um.redoStack : um.undoStack).at(-1);
    instead?.meta.set(MOVED, move);
    if (p === move.to.deref()) {
      move.there = type === 'redo';
      if (move.there)
        void takeAgain(move).catch((error) => notifyError(t('project-cut-not-removed'), error));
      else
        void giveBack(move).catch((error) => {
          // They could not be given back: they stay where they went.
          notifyError(t('home-undo-failed'), error);
          if (um.redoStack.at(-1)?.meta.get(MOVED) === move) p.redo();
        });
      return;
    }
    move.here = type === 'undo';
    const to = still(move.to);
    if (move.here) {
      // Written in since they went there, they stay there too.
      if (move.there && to && lastStep(to)?.meta.get(MOVED) === move) to.undo();
    } else if (!move.there) {
      if (to?.undoManager.redoStack.at(-1)?.meta.get(MOVED) === move) to.redo();
      else {
        // They cannot be made there again: they stay here. The step done again is done with, as Yjs has it, and is undone.
        um.currStackItem = null;
        p.undo();
      }
    }
  });
}
