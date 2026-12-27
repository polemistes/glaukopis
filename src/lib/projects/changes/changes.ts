/**
 * The changes of folders and projects made in the list at the left: each
 * is made, said in a message, and
 * remembered with its way back, so that it can be undone from the message
 * or by the keys (see `undo.svelte.ts`). A change that fails is said where
 * it is asked for: those that ask for a name throw, so that the dialog or
 * the field can say why; the others say it themselves.
 */

import { isPhone } from '$lib/shell/windows/phone';
import type { Folder, ProjectInfo } from '$lib/api/projects';
import { INBOX, projectTrash } from '$lib/api/projects';
import { sharingRename } from '$lib/api/sharing';
import { t } from '$lib/i18n';
import {
  closeHere,
  goneHere,
  lastStep,
  makeCarried,
  openedHere,
  openElsewhere,
  readElsewhere,
  removeCarried,
  saidOf,
  takeMoveBack,
  writeElsewhere,
  type Elsewhere,
  type Move,
} from '../elsewhere';
import { portable } from '../portable';
import { topmost as topmostOf } from '$lib/project/model/tree';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { projects } from '../projects.svelte';
import { router } from '$lib/state/router.svelte';
import { confirm } from '$lib/ui/confirm.svelte';
import type { DragPayload } from '$lib/ui/drag.svelte';
import { notify, notifyError } from '$lib/ui/toast.svelte';
import { closedTrees } from './closed.svelte';
import { ancestors, descendants, folderOf, parentOf, topmost } from '$lib/ui/folders';
import { listUi } from '$lib/sides/list.svelte';
import { homeUndo, NotNow } from './undo.svelte';

const folderName = (id: string | null) => (id ? projects.folder(id)?.name : undefined);
const projectNamed = (id: string) => projects.list.find((p) => p.id === id);
const shown = (folder: string | null) => listUi.reveal(ancestors(projects.folders, folder));

/**
 * Names a project. Its name is that of its own element, and the
 * list's copy of it is written at each save; so the copy is written first,
 * which shows the name in the list at once and refuses a name that will not
 * do before anything else is written, and then the element is named: in the
 * project open in the view, as one step its undo takes back, or in the
 * project opened from disk for it and let go.
 */
async function nameProject(p: ProjectInfo, name: string) {
  await projects.rename(p.id, name);
  await writeElsewhere(p.id, (project) => project.setName(name));
  // Those who share it are told the name by the server; the server itself takes no harm from failing.
  if (p.sharing?.owner) sharingRename(p.id, name).catch(() => {});
}

/** Renames a project. */
export async function renameProject(p: ProjectInfo, name: string) {
  const old = p.name;
  if (name === old) return;
  await nameProject(p, name);
  homeUndo.remember({
    message: t('home-renamed', { old, name }),
    undo: () => nameProject(p, old),
    redo: () => nameProject(p, name),
  });
}

/** Renames a folder. */
export async function renameFolder(f: Folder, name: string) {
  const old = f.name;
  if (name === old) return;
  await projects.renameFolder(f.id, name);
  homeUndo.remember({
    message: t('home-renamed', { old, name }),
    undo: () => projects.renameFolder(f.id, old),
    redo: () => projects.renameFolder(f.id, name),
  });
}

/** Brings a project back from the trash, the last it went there: what undoes its making or its deletion. */
export async function bringBack(id: string) {
  const entry = (await projectTrash()).find((x) => x.info.id === id);
  if (!entry) throw new Error(t('home-not-in-trash'));
  await projects.restore(entry.entry);
}

/**
 * Puts a project in the trash, where it is deleted and where what is undone
 * or done again takes it away: a project open in the window is never taken
 * away from under the writer. The sides that show it close, as
 * Close in the list does, or the view is left for the home where
 * the window has no sides; it is put in the trash once it is closed and on
 * disk; where it is still open after that, nothing is done, and the writer
 * is told why.
 */
export async function trash(id: string) {
  if (openedHere(id)) {
    if (!closeHere(id)) router.go({ view: 'home' });
    if (!(await goneHere(id, 10_000))) throw new NotNow(t('home-open-now'));
  }
  await projects.closed(id);
  await projects.remove(id);
}

/**
 * Says that a project was made, of whatever it was, and remembers it with its way back, as every change of the
 * list: `message` where more is to be said than that.
 */
export function projectMade(
  made: Pick<ProjectInfo, 'id' | 'name'>,
  message = t('home-project-made', { name: made.name }),
  options: { quietly?: boolean } = {},
) {
  homeUndo.remember(
    { message, undo: () => trash(made.id), redo: () => bringBack(made.id) },
    options,
  );
}

/**
 * Makes a project, in a folder or in none, with what `begun` writes in it
 * there from the beginning: where that fails there is no project. With
 * `quietly` it is remembered for the undo of the list and not said: whoever
 * asked for it says it.
 */
export async function makeProject(
  name: string,
  folder: string | null,
  options: { quietly?: boolean; begun?: (project: Project) => Promise<void> } = {},
): Promise<ProjectInfo> {
  const made = await projects.create(name, folder);
  if (options.begun) {
    try {
      await writeElsewhere(made.id, options.begun);
    } catch (error) {
      await trash(made.id).catch((left) => console.error('what was begun is still there', left));
      throw error;
    }
  }
  shown(folder);
  projectMade(made, undefined, options);
  return made;
}

/**
 * Names the element of a project that was just made with what another holds,
 * as the list names the project: at each save the list takes the name from
 * there, and it would be the name of the other again.
 */
export async function nameCopy(made: ProjectInfo) {
  await writeElsewhere(made.id, (project) => project.setName(made.name));
}

/** Makes a copy of a project, beside it, with all that is written in it where it is open here. */
export async function copyProject(p: ProjectInfo, name: string): Promise<ProjectInfo> {
  await openedHere(p.id)?.written();
  const made = await projects.duplicate(p.id, name);
  await nameCopy(made);
  projectMade(made);
  return made;
}

/** Makes a folder, in another or at the top. */
export async function makeFolder(name: string, parent: string | null): Promise<Folder> {
  const made = await projects.createFolder(name, parent);
  shown(parent);
  homeUndo.remember({
    message: t('home-folder-made', { name: made.name }),
    undo: () => projects.deleteFolder(made.id),
    redo: async () => {
      await projects.createFolder(made.name, parent, made.id);
    },
  });
  return made;
}

/** What is moved: projects and folders, by id. */
export interface Things {
  projects: string[];
  folders: string[];
}

/** What is dragged when several are: projects and folders together. */
export const THINGS = 'home-things';

/** What a payload dragged on the home carries: one project, one folder, or several of both. */
export function thingsOf(payload: DragPayload): Things | null {
  if (payload.kind === 'project') return { projects: [payload.data as string], folders: [] };
  if (payload.kind === 'folder') return { projects: [], folders: [payload.data as string] };
  if (payload.kind === THINGS) return payload.data as Things;
  return null;
}

/** Whether anything of what is dragged would move, dropped into a folder or at the top. */
export function wouldMove(dragged: Things, into: string | null): boolean {
  const folders = projects.folders;
  const things = topmost(folders, projects.list, dragged);
  return (
    things.projects.some((id) => {
      const p = projectNamed(id);
      return !!p && folderOf(folders, p) !== into;
    }) ||
    things.folders.some((id) => {
      const f = projects.folder(id);
      // The Inbox stays where it is.
      if (!f || id === INBOX) return false;
      return parentOf(folders, f) !== into && !(into && descendants(folders, id).has(into));
    })
  );
}

/**
 * Moves projects and folders into a folder, or out of all folders. What is
 * there already stays, a folder is not put into itself or into what lies
 * under it, and what lies in a folder that is moved as well goes with it,
 * not out of it beside it. One change, undone as one. Whether anything moved.
 */
export async function moveThings(chosen: Things, into: string | null): Promise<boolean> {
  const folders = projects.folders;
  const things = topmost(folders, projects.list, chosen);
  const moves: { kind: 'project' | 'folder'; id: string; from: string | null; name: string }[] = [];
  for (const id of things.projects) {
    const p = projectNamed(id);
    if (!p) continue;
    const from = folderOf(folders, p);
    if (from !== into) moves.push({ kind: 'project', id, from, name: p.name });
  }
  for (const id of things.folders) {
    const f = projects.folder(id);
    if (!f || id === INBOX) continue;
    const from = parentOf(folders, f);
    if (from === into || (into && descendants(folders, id).has(into))) continue;
    moves.push({ kind: 'folder', id, from, name: f.name });
  }
  if (!moves.length) return false;
  const put = async (kind: 'project' | 'folder', id: string, folder: string | null) => {
    if (kind === 'project') await projects.moveToFolder(id, folder);
    else await projects.moveFolder(id, folder);
  };
  const done: typeof moves = [];
  try {
    for (const m of moves) {
      await put(m.kind, m.id, into);
      done.push(m);
    }
  } catch (error) {
    notifyError(t('home-move-failed'), error);
    if (!done.length) return false;
  }
  shown(into);
  const target = folderName(into);
  homeUndo.remember({
    message:
      done.length === 1
        ? target
          ? t('home-moved-to', { name: done[0].name, folder: target })
          : t('home-moved-out', { name: done[0].name })
        : target
          ? t('home-moved-many-to', { count: done.length, folder: target })
          : t('home-moved-many-out', { count: done.length }),
    undo: async () => {
      for (const m of done.slice().reverse()) await put(m.kind, m.id, m.from);
    },
    redo: async () => {
      for (const m of done) await put(m.kind, m.id, into);
    },
  });
  return true;
}

/** A folder as it was before it was deleted, and what lay right in it. */
interface Deleted {
  folder: Folder;
  parent: string | null;
  folders: string[];
  projects: string[];
}

function asItWas(f: Folder): Deleted {
  const folders = projects.folders;
  return {
    folder: f,
    parent: parentOf(folders, f),
    folders: folders.filter((x) => parentOf(folders, x) === f.id).map((x) => x.id),
    projects: projects.list.filter((p) => folderOf(folders, p) === f.id).map((p) => p.id),
  };
}

/** Makes a deleted folder again as it was, under its own id, and puts back what was in it. */
async function makeAgain(d: Deleted) {
  await projects.createFolder(d.folder.name, d.parent, d.folder.id);
  for (const id of d.folders) await projects.moveFolder(id, d.folder.id);
  for (const id of d.projects) await projects.moveToFolder(id, d.folder.id);
}

/**
 * Deletes projects and folders, when that is confirmed: the projects go to
 * the trash, one that is open closed first, and what is in a folder moves
 * up to where the folder was. One change, undone as one. Whether anything
 * was deleted.
 */
export async function deleteThings(things: Things): Promise<boolean> {
  // The Inbox is never deleted.
  const folders = things.folders
    .map((id) => projects.folder(id))
    .filter((f): f is Folder => !!f && f.id !== INBOX);
  const list = things.projects.map(projectNamed).filter((p) => !!p);
  if (!folders.length && !list.length) return false;
  if (folders.length && !(await askFolders(folders))) return false;
  if (list.length && !(await askProjects(list))) return false;

  const gone: Deleted[] = [];
  const trashed: ProjectInfo[] = [];
  try {
    // One at a time, each as the folders then stand: a folder in another
    // that is deleted too has moved up by then.
    for (const f of folders) {
      const now = projects.folder(f.id);
      if (!now) continue;
      const d = asItWas(now);
      await projects.deleteFolder(f.id);
      gone.push(d);
    }
    for (const p of list) {
      await trash(p.id);
      trashed.push(p);
    }
  } catch (error) {
    // A project that stays open is no failure: it is said, and left where it is.
    if (error instanceof NotNow) notify(error.message);
    else notifyError(t('home-delete-failed'), error);
    if (!gone.length && !trashed.length) return false;
  }
  const message =
    gone.length + trashed.length > 1
      ? t('home-deleted-many', { count: gone.length + trashed.length })
      : gone.length
        ? t('home-folder-deleted', { name: gone[0].folder.name })
        : t('home-deleted', { name: trashed[0].name });
  homeUndo.remember({
    message,
    undo: async () => {
      for (const p of trashed) await bringBack(p.id);
      for (const d of gone.slice().reverse()) await makeAgain(d);
    },
    redo: async () => {
      for (const d of gone) await projects.deleteFolder(d.folder.id);
      for (const p of trashed) await trash(p.id);
    },
  });
  return true;
}

function askFolders(folders: Folder[]): Promise<boolean> {
  return confirm(
    folders.length === 1
      ? {
          title: t('home-folder-delete-title', { name: folders[0].name }),
          message: t('home-folder-delete-message'),
          confirm: t('home-folder-delete-confirm'),
          danger: true,
        }
      : {
          title: t('home-folders-delete-title', { count: folders.length }),
          message: t('home-folders-delete-message'),
          confirm: t('home-folders-delete-confirm'),
          danger: true,
        },
  );
}

function askProjects(list: ProjectInfo[]): Promise<boolean> {
  if (list.length === 1) {
    const p = list[0];
    return confirm({
      title: t('home-delete-title', { name: p.name }),
      message: p.sharing
        ? p.sharing.owner
          ? t('home-delete-owner')
          : t('home-delete-member')
        : isPhone()
          ? t('home-delete-message-phone')
          : t('home-delete-message'),
      confirm: t('home-delete-confirm'),
      danger: true,
    });
  }
  return confirm({
    title: t('home-delete-many-title', { count: list.length }),
    message: list.some((p) => p.sharing)
      ? t('home-delete-many-shared')
      : isPhone()
        ? t('home-delete-many-message-phone')
        : t('home-delete-many-message'),
    confirm: t('home-delete-many-confirm'),
    danger: true,
  });
}

/** Elements that were carried: the topmost of what was made there, what they are as they were made, and the move. */
interface Carried {
  made: string[];
  as: string;
  move: Move;
}

/**
 * Carries elements from one project to another, each with all under it,
 * as a drop from one pane onto the other does: made there under the
 * element given, removed here. Both are opened to be written in, and let
 * go. Undone, they are given back as they were where they stood, with all
 * that hung on them; where they have been written in since, they are carried
 * back as they are.
 */
export async function carryElements(
  fromId: string,
  ids: string[],
  toId: string,
  under: string,
  back: { parent: string; before: string | null },
  message: string,
) {
  const carry = async (
    a: string,
    these: string[],
    b: string,
    place: { parent: string; before: string | null },
  ): Promise<Carried | null> => {
    // Always in the same order, so that two that carry between the same two do not wait for one another.
    const [first, second] = [a, b].sort();
    const one = await openElsewhere(first);
    // The first is let go where the second cannot be opened.
    const two = await openElsewhere(second).catch(async (error: unknown) => {
      await one.close();
      throw error;
    });
    const [from, to] = first === a ? [one, two] : [two, one];
    const onDisk = async (side: Elsewhere) => {
      if (!side.here) side.project.undoManager.clear();
      await side.project.written();
    };
    try {
      const going = topmostOf(
        from.project.tree(),
        these.filter((id) => id !== PROJECT && from.project.node(id)),
      );
      const list = to.project.tree().children.get(place.parent) ?? [];
      const at = place.before ? list.indexOf(place.before) : -1;
      const made = makeCarried(
        portable(from.project, going),
        to.project,
        { under: place.parent, keepFolded: true, index: at < 0 ? undefined : at },
        true,
      );
      if (!made.length) return null;
      const step = to.here ? lastStep(to.project) : undefined;
      const as = saidOf(portable(to.project, made));
      // They are taken away only when they are on the disk where they went: whatever fails, they are in one of the two.
      await onDisk(to);
      const move = removeCarried(to.project, step, from.project, going);
      await onDisk(from);
      return { made, as, move };
    } finally {
      await from.close();
      await to.close();
      closedTrees.again(a);
      closedTrees.again(b);
    }
  };
  let carried: Carried | null;
  try {
    carried = await carry(fromId, ids, toId, { parent: under, before: null });
  } catch (error) {
    notifyError(t('home-failed'), error);
    return;
  }
  if (!carried) return;
  homeUndo.remember({
    message,
    undo: async () => {
      if (!carried) return;
      const { made, as, move } = carried;
      const asMade = await readElsewhere(
        toId,
        (p) => !made.some((id) => p.node(id)) || saidOf(portable(p, made)) === as,
      );
      if (!asMade) {
        ids = (await carry(toId, made, fromId, back))?.made ?? [];
        return;
      }
      await takeMoveBack(move);
      await writeElsewhere(toId, (p) => p.remove(made));
      closedTrees.again(fromId);
      closedTrees.again(toId);
    },
    redo: async () => {
      carried = await carry(fromId, ids, toId, { parent: under, before: null });
    },
  });
}
