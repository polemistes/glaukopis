/** The list of projects, and opening one. */

import {
  folderCreate,
  folderDelete,
  folderMove,
  folderRename,
  foldersList,
  folderSetOpen,
  favouriteSet,
  favouritesList,
  onProjectUpdate,
  projectAppend,
  projectCreate,
  projectDate,
  projectRestore,
  projectDelete,
  projectDuplicate,
  projectList,
  projectKept,
  projectKeepVersion,
  projectLoad,
  projectMoveToFolder,
  projectReadableWrite,
  projectRename,
  projectSaveKept,
  projectSaveState,
  INBOX,
  type Folder,
  type LoadedProject,
  type ProjectInfo,
} from '$lib/api/projects';
import { shapingToOpen } from '$lib/project/model/earlier/shaping';
import { EarlierForm, FORM, formOfStored, LaterForm } from '$lib/project/model/form';
import { t } from '$lib/i18n';
import { gather, sendCopy } from '$lib/org/folder';
import { Project, type Persistence, type Summary } from '$lib/project/model/project.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { authorOf, settings } from '$lib/state/settings.svelte';

class ProjectsState {
  list = $state.raw<ProjectInfo[]>([]);
  /** The folders as the core has them. */
  #stored = $state.raw<Folder[]>([]);
  /**
   * The folders the projects are put in, the Inbox among them
   * under its name in the writer's language, which the core does not know.
   */
  folders = $derived.by(() => {
    const inbox = t('home-inbox');
    return this.#stored.map((f) =>
      f.id === INBOX && f.name !== inbox ? { ...f, name: inbox } : f,
    );
  });
  /** The favourite projects, by id, in the order they were made favourites. */
  favourites = $state.raw<string[]>([]);
  loaded = $state(false);
  /** The project that was opened last while the application has run. */
  lastOpened = $state<string | null>(null);
  /** Projects that are being closed, until what was written in them is on disk. */
  #closing = new Map<string, Promise<unknown>>();

  /** A project is being closed: what reads it from disk waits for this. */
  closing(id: string, done: Promise<unknown>) {
    const settled = done.catch(() => {});
    this.#closing.set(id, settled);
    void settled.then(() => {
      if (this.#closing.get(id) === settled) this.#closing.delete(id);
    });
  }

  /** When a project that is being closed is on disk; at once, for one that is not. */
  async closed(id: string): Promise<void> {
    await this.#closing.get(id);
  }

  /**
   * Waits until nobody has the project open from disk, nor is opening it,
   * and gives what is to be called when one is done with it oneself: until
   * then the others wait, so that it is never open twice in the window, of
   * which one would be saved over the other. A project that is open in the
   * view is done with once it is known to be (`elsewhere.ts`), and is
   * written in there.
   */
  async turn(id: string): Promise<() => void> {
    while (this.#closing.has(id)) await this.#closing.get(id);
    let done!: () => void;
    this.closing(id, new Promise<void>((resolve) => (done = resolve)));
    return done;
  }

  async load() {
    try {
      const [list, folders, favourites] = await Promise.all([
        projectList(),
        foldersList(),
        favouritesList(),
      ]);
      this.list = list;
      this.#stored = folders;
      this.favourites = favourites;
    } catch (error) {
      notifyError(t('project-list-unreadable'), error);
    }
    this.loaded = true;
  }

  /**
   * Whether a project is there no more: deleted in another window, or on another computer. The disk is
   * asked, since what is listed here may have been read before the project was made.
   */
  async gone(id: string): Promise<boolean> {
    return !(await projectList()).some((p) => p.id === id);
  }

  /** Makes a project, in the folder given or in none; under an id, where one is given. */
  async create(name: string, folder: string | null = null, id?: string): Promise<ProjectInfo> {
    const info = await projectCreate(name, id, folder);
    // The list may have been read again meanwhile, with the project in it.
    this.put(info);
    return info;
  }

  /**
   * Says when a project was made, where that is another day than the one
   * it was written on this computer: a thing collected then, and made a
   * document now. It is its day in the list too, until it is written in.
   */
  async date(id: string, made: string) {
    try {
      this.put(await projectDate(id, made));
    } catch (error) {
      // The document is there all the same, dated today.
      console.warn(`the document ${id} could not be given its day`, error);
    }
  }

  async rename(id: string, name: string) {
    const info = await projectRename(id, name);
    this.list = this.list.map((p) => (p.id === id ? info : p));
  }

  /** Names a project in the list as it is named where it is open. What is on disk follows as it is saved. */
  called(id: string, name: string) {
    if (!name.trim() || !this.list.some((p) => p.id === id && p.name !== name)) return;
    this.list = this.list.map((p) => (p.id === id ? { ...p, name } : p));
  }

  async duplicate(id: string, name: string): Promise<ProjectInfo> {
    const info = await projectDuplicate(id, name);
    this.put(info);
    return info;
  }

  /** Counts the times a project went into the trash or came out of it: what shows the trash reads it again. */
  trashed = $state(0);

  async remove(id: string) {
    await projectDelete(id);
    this.list = this.list.filter((p) => p.id !== id);
    // The core takes a deleted project off the favourites; brought back, it is not one again.
    this.favourites = this.favourites.filter((f) => f !== id);
    this.trashed++;
  }

  /** Brings a project back from the trash, by its entry there. */
  async restore(entry: string): Promise<ProjectInfo> {
    const info = await projectRestore(entry);
    this.put(info);
    this.trashed++;
    return info;
  }

  put(info: ProjectInfo) {
    this.list = this.list.some((p) => p.id === info.id)
      ? this.list.map((p) => (p.id === info.id ? info : p))
      : [info, ...this.list];
  }

  // ---- favourites ----

  isFavourite(id: string): boolean {
    return this.favourites.includes(id);
  }

  async setFavourite(id: string, on: boolean) {
    this.favourites = await favouriteSet(id, on);
  }

  // ---- folders ----

  folder(id: string | null | undefined): Folder | undefined {
    return id ? this.folders.find((f) => f.id === id) : undefined;
  }

  async createFolder(name: string, parent: string | null, id?: string): Promise<Folder> {
    const folder = await folderCreate(name, parent, id);
    this.#stored = [...this.#stored.filter((f) => f.id !== folder.id), folder];
    return folder;
  }

  async renameFolder(id: string, name: string) {
    const folder = await folderRename(id, name);
    this.#stored = this.#stored.map((f) => (f.id === id ? folder : f));
  }

  async setFolderOpen(id: string, open: boolean) {
    const folder = await folderSetOpen(id, open);
    this.#stored = this.#stored.map((f) => (f.id === id ? folder : f));
  }

  async moveFolder(id: string, parent: string | null) {
    const folder = await folderMove(id, parent);
    this.#stored = this.#stored.map((f) => (f.id === id ? folder : f));
  }

  /** What was in the folder moves up to where it was: the projects are read again to see where. */
  async deleteFolder(id: string) {
    await folderDelete(id);
    const [list, folders] = await Promise.all([projectList(), foldersList()]);
    this.list = list;
    this.#stored = folders;
  }

  async moveToFolder(id: string, folder: string | null) {
    this.put(await projectMoveToFolder(id, folder));
  }
}

export const projects = new ProjectsState();

export interface OpenProject {
  info: ProjectInfo;
  project: Project;
}

/** How many of the projects last opened are remembered. */
const REMEMBERED = 20;

/** A project was opened in a side of the window: the start screen shows it first among those last opened. */
export function rememberOpened(id: string) {
  const recent = settings.value.recentProjects ?? [];
  if (recent[0] !== id)
    settings.set('recentProjects', [id, ...recent.filter((x) => x !== id)].slice(0, REMEMBERED));
}

/** The projects open in this window, by id, that another window's changes are applied to. */
const openHere = new Map<string, Set<Project>>();
/** What came for a project while it was being read, for each reading of it: applied once it is read. */
const beingRead = new Map<string, Set<Uint8Array[]>>();
let listening: Promise<unknown> | null = null;

/**
 * Applies what another window wrote into a project to every copy of it open
 * in this window; the closed are forgotten as they are met. One that is being
 * read from disk is given it when it is read.
 */
export function fromAnotherWindow(id: string, update: Uint8Array) {
  for (const heard of beingRead.get(id) ?? []) heard.push(update);
  const here = openHere.get(id);
  if (!here) return;
  for (const project of [...here]) {
    if (project.closed) here.delete(project);
    else project.applyFromWindow(update);
  }
  if (!here.size) openHere.delete(id);
}

/** Holds a project opened in this window, so that what other windows write into it comes to it. */
function heldOpen(id: string, project: Project) {
  for (const [key, set] of openHere) {
    for (const p of set) if (p.closed) set.delete(p);
    if (!set.size) openHere.delete(key);
  }
  openHere.set(id, (openHere.get(id) ?? new Set()).add(project));
}

/**
 * Opens a project from disk. It listens before it reads: what another window
 * writes meanwhile may not be in what is read, and what is written after it
 * could not be applied without it.
 */
export async function openProject(id: string): Promise<OpenProject> {
  projects.lastOpened = id;
  const heard: Uint8Array[] = [];
  beingRead.set(id, (beingRead.get(id) ?? new Set()).add(heard));
  try {
    listening ??= onProjectUpdate(fromAnotherWindow).catch((error) =>
      console.warn('The changes of other windows are not heard', error),
    );
    await listening;
    return await readProject(id, heard);
  } finally {
    const reading = beingRead.get(id);
    reading?.delete(heard);
    if (!reading?.size) beingRead.delete(id);
  }
}

/**
 * Brings a project that an earlier version wrote into shape on the disk, as the pass at the first start does
 * (`home/shaping.ts`), and gives the changes after its state as they are then: for one that has come since, from a
 * computer that still has that version, and for a copy of an earlier version. The document as it stood is kept among its
 * earlier versions before anything is written. Nothing is asked: the first start has asked. One that cannot be brought
 * into shape is refused with nothing written. A phone cannot keep a version, so that nothing is done there: such a
 * document is not opened on it, nor marked as converted, and waits for a computer.
 */
async function broughtIntoShape(
  id: string,
  { info, state, updates }: LoadedProject,
): Promise<Uint8Array[]> {
  if (document.documentElement.dataset.phone !== undefined) {
    const isNew = !state && !updates.length;
    if (!isNew && formOfStored(state, updates) < FORM)
      throw new EarlierForm(t('project-earlier-phone'));
    return updates;
  }
  const shaping = shapingToOpen(info.name, state, updates);
  if (!shaping) return updates;
  await projectKeepVersion(id, shaping.before);
  await projectAppend(id, shaping.change, true, Date.now(), true);
  return [...updates, shaping.change];
}

/** Reads a project from disk and makes it, with what came of it from other windows meanwhile. */
async function readProject(id: string, heard: Uint8Array[]): Promise<OpenProject> {
  const [loaded, kept] = await Promise.all([projectLoad(id), projectKept(id)]);
  // A project of a later form of the texts is not opened: its editors would
  // take out of it what this version does not know. Asked of
  // what is on disk, before anything is made of it.
  if (formOfStored(loaded.state, loaded.updates) > FORM) throw new LaterForm(t('project-later'));
  const updates = await broughtIntoShape(id, loaded);
  const persistence: Persistence = {
    append: (update: Uint8Array, here: boolean, time: number, quiet?: boolean) =>
      projectAppend(id, update, here, time, quiet),
    saveState: async (state: Uint8Array, summary: Summary, keep: boolean) => {
      const info = await projectSaveState(id, state, summary, keep);
      // One that was deleted in another window is saved where it is, in the trash, and is not listed again.
      if (projects.list.some((p) => p.id === id)) projects.put(info);
    },
    // The readable copy is a computer's: the phone keeps none (its page is marked so).
    readable:
      document.documentElement.dataset.phone === undefined
        ? (project) =>
            sendCopy(gather(project), (org, beside) => projectReadableWrite({ id }, beside, org))
        : undefined,
    saveKept: (kept) => projectSaveKept(id, kept),
  };
  const project = new Project(persistence);
  // Where things came from, where it stays here, read with the document.
  project.loadKept(kept);
  project.load(loaded.state, updates);
  for (const update of heard) project.applyFromWindow(update);
  heldOpen(id, project);
  // A new project begins with its own element, named after it. One that was joined
  // and has not been fetched is left empty: what it holds is on its way.
  if (!(loaded.info.sharing && project.nodes.size === 0)) {
    // A new project is the writer's own, as their details in the settings say.
    project.begin(loaded.info.name, authorOf(settings.value));
    project.undoManager.clear();
  }
  return { info: loaded.info, project };
}
