/**
 * What is done with projects and folders from the list at the left and the
 * start screen: the menus of a project and a folder; the
 * menus of the list's head, which begin, join and open projects and show
 * the deleted ones; and the dialogs these ask for, a name, the earlier
 * versions, the works of a project file, the trash, joining, the project of
 * all the projects. Each place has its own, shown by
 * `ProjectActionsHost.svelte`; what opens a project is the place's.
 */

import { open as chooseFile, save } from '@tauri-apps/plugin-dialog';
import AppWindow from '@lucide/svelte/icons/app-window';
import ChevronRight from '@lucide/svelte/icons/chevron-right';
import Columns2 from '@lucide/svelte/icons/columns-2';
import Copy from '@lucide/svelte/icons/copy';
import FileDown from '@lucide/svelte/icons/file-down';
import FileInput from '@lucide/svelte/icons/file-input';
import FilePlus from '@lucide/svelte/icons/file-plus';
import FileText from '@lucide/svelte/icons/file-text';
import Files from '@lucide/svelte/icons/files';
import FileCog from '@lucide/svelte/icons/file-cog';
import FolderDown from '@lucide/svelte/icons/folder-down';
import Network from '@lucide/svelte/icons/network';
import FolderInput from '@lucide/svelte/icons/folder-input';
import FolderOpen from '@lucide/svelte/icons/folder-open';
import FolderOutput from '@lucide/svelte/icons/folder-output';
import FolderPlus from '@lucide/svelte/icons/folder-plus';
import History from '@lucide/svelte/icons/history';
import Import from '@lucide/svelte/icons/import';
import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
import Minimize2 from '@lucide/svelte/icons/minimize-2';
import Pencil from '@lucide/svelte/icons/pencil';
import SquareArrowOutUpRight from '@lucide/svelte/icons/square-arrow-out-up-right';
import Star from '@lucide/svelte/icons/star';
import Trash2 from '@lucide/svelte/icons/trash-2';
import Users from '@lucide/svelte/icons/users';
import Waypoints from '@lucide/svelte/icons/waypoints';
import X from '@lucide/svelte/icons/x';
import { isBackendError } from '$lib/api/backend';
import { isDocumentPath, isPlainTextPath } from '$lib/api/imported';
import { isReadPath } from '$lib/api/ocr';
import {
  projectTrash,
  type FileChoice,
  type Folder,
  type FoundWork,
  type ProjectInfo,
  type Trashed,
} from '$lib/api/projects';
import { aboutDocumentUi } from '$lib/sides/about-document.svelte';
import { copyToSurface } from '$lib/sides/onto-surface';
import { bringIn, chooseDocument } from '$lib/documents/bringing.svelte';
import { TypeToBe } from '$lib/documents/type-to-be.svelte';
import { usualType } from '$lib/document/documents.svelte';
import { currentProject } from '$lib/editor/base/references.svelte';
import { goThroughWhenOpen } from '$lib/sides/found.svelte';
import { t } from '$lib/i18n';
import { keysFor } from '$lib/shell/keys.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { projects } from '$lib/projects/projects.svelte';
import { PROJECT } from '$lib/project/model/types';
import { settings } from '$lib/state/settings.svelte';
import { surfaces } from '$lib/projects/surfaces.svelte';
import { formatRoute, router } from '$lib/state/router.svelte';
import type { MapMode } from '$lib/api/arrangement';
import { askTicked, confirm } from '$lib/ui/confirm.svelte';
import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
import { describeError, notify, notifyError, notifyOk } from '$lib/ui/toast.svelte';
import { safeFileName } from '$lib/util/file-name';
import {
  copyProject,
  deleteThings,
  makeFolder,
  makeProject,
  moveThings,
  projectMade,
  renameFolder,
  renameProject,
} from '$lib/projects/changes/changes';
import { folderOf, folderTree, foldersOpenTo } from '$lib/ui/folders';
import { INBOX, inInbox, receiveIn, receiving } from '$lib/projects/changes/inbox';
import { newWindow } from '$lib/sides/list.svelte';
import { addFiles } from './taking-in';
import {
  isMindMapPath,
  kindOfPath,
  leftOutLines,
  makeFromMindMap,
  MINDMAP_ENDINGS,
  OPENED_ENDINGS,
  writeMindMap,
} from './mindmap-file';
import { makeFromOrg, ORG_ENDING, writeOrgFolder } from './org-file';
import {
  ENDING,
  fileName,
  given,
  hasWhence,
  makeFromFile,
  read,
  writeProjectFile,
  type Made,
} from './project-file';

/** What a name is asked for. */
export type Purpose = 'new' | 'rename' | 'copy' | 'folder' | 'folder-rename';

export interface Naming {
  purpose: Purpose;
  project?: ProjectInfo;
  folder?: Folder;
  /** The folder a new folder or project is made in. */
  parent?: string | null;
  /** The type that a new project is to have. */
  type?: TypeToBe;
  value: string;
  error: string | null;
}

/** What becomes a project when it is chosen or dropped: a document, a PDF or a picture, whose text is read. */
export const written = (path: string) =>
  isDocumentPath(path) || isPlainTextPath(path) || isReadPath(path);

/** A project file, by its ending. */
const isProjectFile = (path: string) => path.toLowerCase().endsWith(`.${ENDING}`);

/** What becomes a project when it is dropped: a document, a project file, or a mind map of another program. */
export const droppedAsProject = (path: string) =>
  written(path) || isProjectFile(path) || isMindMapPath(path);

/** Whether the name asked for is that of a folder. */
export const ofFolder = (purpose: Purpose) => purpose === 'folder' || purpose === 'folder-rename';

/** The title of the dialog that asks for a name. */
export function namingTitle(purpose: Purpose): string {
  switch (purpose) {
    case 'new':
      return t('home-new');
    case 'rename':
      return t('home-rename-title');
    case 'copy':
      return t('home-duplicate-title');
    case 'folder':
      return t('home-new-folder');
    case 'folder-rename':
      return t('home-folder-rename-title');
  }
}

/** The words of the button that does it. */
export function namingAction(purpose: Purpose): string {
  if (purpose === 'new' || purpose === 'folder') return t('home-create');
  if (purpose === 'rename' || purpose === 'folder-rename') return t('common-rename');
  return t('home-duplicate');
}

/** The works of a project file that something is to be chosen for, while it is asked. */
export interface Asking {
  /** The name the project will have. */
  name: string;
  works: FoundWork[];
  /** What is chosen for each that is asked about, by its id in the file. */
  choices: Record<string, FileChoice>;
  /** Gives the choices, or nothing to make nothing. */
  resolve: (choices: Record<string, FileChoice> | null) => void;
}

export interface ActionsPlace {
  /** Opens a project; with a mode, in that view rather than where it was left. */
  open: (p: ProjectInfo, mode?: MapMode) => void;
  /** A project was moved to the trash. */
  deleted?: () => void;
}

/** Whether a thing's tree or contents are folded where it is shown, and the toggle. */
export interface Folding {
  folded: boolean;
  toggle: () => void;
}

/** Where a project's menu is shown, and what that place adds to it. */
export interface ProjectPlace {
  /**
   * The projects shown in the sides of the window: they are not opened from
   * here, and are closed from here; the others are opened beside them. One
   * of them is renamed in its own element, and closed before it is deleted.
   */
  shown?: readonly string[];
  /** Closes the sides that show the project. */
  close?: (project: string) => void;
  /** Shows a project beside the open one. Given only where a project is open. */
  beside?: (project: string) => void;
  /** Where the place shows the project's map under it: whether it is folded, and the toggle. */
  fold?: Folding;
  /** Where the place renames in place; else the dialog asks. */
  rename?: () => void;
  /** Opens the window of the project's sharing, opening the project first where it is not shown. */
  share?: (project: string) => void;
}

/** Where a folder's menu is shown, and what that place adds to it. */
export interface FolderPlace {
  fold?: Folding;
  /** Where new things are named in place, the maker; else the dialog asks. */
  make?: (kind: 'project' | 'folder') => void;
  /** Where the place renames in place; else the dialog asks. */
  rename?: () => void;
}

/** Where the menu of an element of a project's tree is shown, under a project in the list. */
export interface ElementPlace {
  /** The project it is an element of, and the element. */
  project: string;
  element: string;
  enter: () => void;
  beside?: () => void;
  fold?: Folding;
}

/** Fold or unfold, as one item, where the place folds. */
function foldItem(fold: Folding | undefined): MenuItem[] {
  if (!fold) return [];
  return [
    {
      label: fold.folded ? t('home-unfold') : t('home-fold'),
      icon: ChevronRight,
      shortcut: keysFor('tree-fold'),
      action: fold.toggle,
    },
  ];
}

export class ProjectActions {
  /** The dialog that asks for a name, while it is open. */
  naming = $state<Naming | null>(null);
  busy = $state(false);
  /** The project whose earlier versions are shown. */
  earlier = $state.raw<ProjectInfo | null>(null);
  /** The works of a project file being opened, while what to do with them is asked. */
  asking = $state<Asking | null>(null);
  /** Whether a project file is being written or read. */
  filing = $state(false);
  /** Whether the dialog that joins a shared project is open. */
  joining = $state(false);
  /** Whether the dialog that makes a project of all the projects is open. */
  mapping = $state(false);
  /** The projects in the trash, as last read: see `readTrash`. */
  trash = $state.raw<Trashed[]>([]);
  /** Whether the trash is shown. */
  showTrash = $state(false);
  /**
   * The notes of another program being imported, each a document, where
   * that is asked for: with the folder or the file to look at at once, where
   * one was handed in.
   */
  importingNotes = $state<{ path: string | null } | null>(null);
  #place: ActionsPlace;

  constructor(place: ActionsPlace) {
    this.#place = place;
  }

  open(p: ProjectInfo, mode?: MapMode) {
    this.#place.open(p, mode);
  }

  /** Asks the name of a new project, and what type it is to have, to be made in the folder given or in none. */
  newProject(parent: string | null = null) {
    const type = new TypeToBe(usualType);
    this.naming = { purpose: 'new', parent, type, value: '', error: null };
  }

  newFolder(parent: string | null) {
    this.naming = { purpose: 'folder', parent, value: '', error: null };
  }

  /** Asks for another name, beginning with the one it has, or with what was typed to begin another. */
  renameFolder(folder: Folder, value = folder.name) {
    this.naming = { purpose: 'folder-rename', folder, value, error: null };
  }

  rename(project: ProjectInfo, value = project.name) {
    this.naming = { purpose: 'rename', project, value, error: null };
  }

  duplicate(project: ProjectInfo) {
    this.naming = {
      purpose: 'copy',
      project,
      value: t('home-copy-name', { name: project.name }),
      error: null,
    };
  }

  /** Does what the dialog asks, with the name written; it stays open, saying why, where that fails. */
  async commit() {
    const naming = this.naming;
    if (!naming || this.busy) return;
    const name = naming.value.trim();
    if (!name) {
      naming.error = ofFolder(naming.purpose)
        ? t('home-folder-name-missing')
        : t('home-name-missing');
      return;
    }
    this.busy = true;
    try {
      if (naming.purpose === 'new') {
        // One that is chosen it has from the beginning; else it is given the usual as it is opened.
        const { type } = naming;
        const begun = type?.isChosen ? (project: Project) => type.give(project) : undefined;
        const made = await makeProject(name, naming.parent ?? null, { begun });
        this.naming = null;
        // The first time, in the view the settings say: its diagram, or its text.
        this.open(made, settings.value.newProjectView ?? 'diagram');
      } else if (naming.purpose === 'folder') {
        await makeFolder(name, naming.parent ?? null);
        this.naming = null;
      } else if (naming.purpose === 'folder-rename' && naming.folder) {
        await renameFolder(naming.folder, name);
        this.naming = null;
      } else if (naming.purpose === 'rename' && naming.project) {
        await renameProject(naming.project, name);
        this.naming = null;
      } else if (naming.purpose === 'copy' && naming.project) {
        await copyProject(naming.project, name);
        this.naming = null;
      }
    } catch (error) {
      if (this.naming) this.naming.error = describeError(error) ?? t('home-failed');
    } finally {
      this.busy = false;
    }
  }

  /** Moves a project to the trash, when that is confirmed; it can be undone. */
  async remove(p: ProjectInfo) {
    if (await deleteThings({ projects: [p.id], folders: [] })) this.#place.deleted?.();
  }

  /** Deletes a folder, when that is confirmed: what is in it moves up. It can be undone. */
  async removeFolder(f: Folder) {
    await deleteThings({ projects: [], folders: [f.id] });
  }

  /** The folders something may be moved into, as a menu: each under the one it lies in. */
  #intoFolders(open: Folder[], current: string | null, move: (folder: string) => void): MenuItem[] {
    const ids = new Set(open.map((f) => f.id));
    return folderTree(projects.folders)
      .filter((x) => ids.has(x.folder.id))
      .map((x) => ({
        label: x.folder.name,
        depth: x.depth,
        checked: x.folder.id === current,
        disabled: x.folder.id === current,
        action: () => move(x.folder.id),
      }));
  }

  /** Moving a project into a folder or out of all, as items of its menu. */
  moveItems(p: ProjectInfo): MenuItem[] {
    const folder = folderOf(projects.folders, p);
    const move = (into: string | null) => void moveThings({ projects: [p.id], folders: [] }, into);
    const into = this.#intoFolders(projects.folders, folder, move);
    return [
      {
        kind: 'submenu',
        label: t('home-menu-move'),
        icon: FolderInput,
        items: into,
        disabled: !into.length,
      },
      ...(folder
        ? [{ label: t('home-menu-out'), icon: FolderOutput, action: () => move(null) } as MenuItem]
        : []),
    ];
  }

  /**
   * The menu of the heading of the favourites: fold it, and whether it is
   * unfolded at the start, as a folder's menu has them.
   */
  favouritesItems(fold: Folding): MenuItem[] {
    return [
      ...foldItem(fold),
      {
        label: t('home-folder-open-at-start'),
        checked: settings.value.favouritesUnfolded,
        action: () => settings.set('favouritesUnfolded', !settings.value.favouritesUnfolded),
      },
    ];
  }

  /**
   * The menu of a folder: fold it, make in it, rename it, move it, delete
   * it. Where the place names new things in place, `make` does it; else the
   * dialog asks.
   */
  folderItems(f: Folder, place: FolderPlace = {}): MenuItem[] {
    const parent = f.parent ?? null;
    const move = (into: string | null) => void moveThings({ projects: [], folders: [f.id] }, into);
    const into = this.#intoFolders(foldersOpenTo(projects.folders, f.id), parent, move);
    const make = place.make;
    // The Inbox is not renamed, moved or deleted; it and the folders in it can be the one that receives.
    const inbox = f.id === INBOX;
    return [
      ...foldItem(place.fold),
      {
        label: t('home-folder-open-at-start'),
        checked: f.open === true,
        action: () =>
          void projects
            .setFolderOpen(f.id, f.open !== true)
            .catch((error) => notifyError(t('home-folder-failed'), error)),
      },
      ...(inInbox(projects.folders, f.id)
        ? [
            {
              label: t('home-receive-here'),
              checked: receiving() === f.id,
              action: () => receiveIn(f.id),
            } as MenuItem,
          ]
        : []),
      { kind: 'separator' },
      {
        label: t('home-owl-new-project'),
        icon: FilePlus,
        shortcut: make ? keysFor('tree-new') : undefined,
        action: () => (make ? make('project') : this.newProject(f.id)),
      },
      {
        label: t('home-owl-new-folder'),
        icon: FolderPlus,
        shortcut: make ? keysFor('tree-new-under') : undefined,
        action: () => (make ? make('folder') : this.newFolder(f.id)),
      },
      // Files of this computer made documents in the folder: text and images; any other file goes to Files.
      { label: t('home-add-files'), icon: Files, action: () => void addFiles(f.id) },
      ...(inbox
        ? ([
            {
              label: t('home-import-notes'),
              icon: Import,
              action: () => (this.importingNotes = { path: null }),
            },
          ] as MenuItem[])
        : ([
            {
              label: t('common-rename'),
              icon: Pencil,
              shortcut: keysFor('tree-rename'),
              action: () => (place.rename ? place.rename() : this.renameFolder(f)),
            },
            { kind: 'separator' },
            {
              kind: 'submenu',
              label: t('home-menu-move'),
              icon: FolderInput,
              items: into,
              disabled: !into.length,
            },
            ...(parent
              ? [{ label: t('home-menu-out'), icon: FolderOutput, action: () => move(null) }]
              : []),
            { kind: 'separator' },
            {
              label: t('home-folder-delete-confirm'),
              icon: Trash2,
              danger: true,
              action: () => void this.removeFolder(f),
            },
          ] as MenuItem[])),
    ];
  }

  /** The menu of an element of a project's tree, under its project in the list: enter it, beside, fold it, copy it to a surface. */
  elementItems(place: ElementPlace): MenuItem[] {
    return [
      {
        label: t('home-enter'),
        icon: Minimize2,
        shortcut: keysFor('tree-enter'),
        action: place.enter,
      },
      ...(place.beside
        ? [{ label: t('home-enter-beside'), icon: Columns2, action: place.beside } as MenuItem]
        : []),
      ...foldItem(place.fold),
      ...copyToSurface({ kind: 'elements', project: place.project, ids: [place.element] }),
    ];
  }

  /**
   * Saves a project as one file, where the user says. The
   * project that is open (`here`) is written to disk first.
   */
  async saveAsFile(p: ProjectInfo, here = false) {
    const open = here ? currentProject() : null;
    const whence = await this.#askWhence(p, open ? () => open.flush() : undefined);
    if (whence === null) return;
    const path = await save({
      title: t('home-file-save-title'),
      defaultPath: fileName(p.name),
      filters: [{ name: t('home-file-filter'), extensions: [ENDING] }],
    });
    if (!path) return;
    // Not every system adds the ending to a name written without it.
    const target = path.toLowerCase().endsWith(`.${ENDING}`) ? path : `${path}.${ENDING}`;
    this.filing = true;
    try {
      await writeProjectFile(p, target, open ? () => open.flush() : undefined, whence);
      notifyOk(t('home-file-saved', { name: p.name }));
    } catch (error) {
      notifyError(t('home-file-save-failed'), error);
    } finally {
      this.filing = false;
    }
  }

  /**
   * Asks, once, whether where things came from goes with a project that is
   * exported, where it has anything of it: false where it has
   * not, nothing where the export is not to be done.
   */
  async #askWhence(p: ProjectInfo, flush?: () => Promise<void>): Promise<boolean | null> {
    let any: boolean;
    try {
      await flush?.();
      const project = await read(p);
      any = hasWhence(project);
      await project.close();
    } catch (error) {
      notifyError(t('home-file-save-failed'), error);
      return null;
    }
    if (!any) return false;
    return askTicked({
      title: t('home-whence-title', { name: p.name }),
      tick: t('home-whence'),
      confirm: t('home-whence-export'),
    });
  }

  /**
   * Saves a project as Org into a folder the user chooses: its
   * Org form, the works it cites and its pictures. The project that is
   * open (`here`) is written to disk first. Files of the same names that are
   * in the folder already are replaced only where the writer says so.
   */
  async saveAsOrg(p: ProjectInfo, here = false) {
    const open = here ? currentProject() : null;
    const whence = await this.#askWhence(p, open ? () => open.flush() : undefined);
    if (whence === null) return;
    const path = await chooseFile({
      title: t('home-org-save-title'),
      directory: true,
      multiple: false,
    });
    if (typeof path !== 'string') return;
    this.filing = true;
    const write = (replace: boolean) =>
      writeOrgFolder(p, path, open ? () => open.flush() : undefined, whence, replace);
    try {
      try {
        await write(false);
      } catch (error) {
        if (!isBackendError(error) || error.kind !== 'there-already') throw error;
        const replaced = await confirm({
          title: t('home-org-replace-title', { files: error.message }),
          message: t('home-org-replace-message'),
          confirm: t('home-org-replace'),
          danger: true,
        });
        if (!replaced) return;
        await write(true);
      }
      notifyOk(t('home-org-saved', { name: p.name }));
    } catch (error) {
      notifyError(t('home-org-save-failed'), error);
    } finally {
      this.filing = false;
    }
  }

  /**
   * Saves a project as a mind map of another program, where the user says:
   * of the kind the ending of the name says, Freeplane's where it says none
   * of theirs. The project that is open (`here`) is written to disk first.
   * What had no place in the map is told.
   */
  async saveAsMindMap(p: ProjectInfo, here = false) {
    const path = await save({
      title: t('home-mindmap-save-title'),
      defaultPath: `${safeFileName(p.name, 'project')}.${MINDMAP_ENDINGS.freeplane}`,
      filters: [
        { name: t('home-mindmap-filter-freeplane'), extensions: [MINDMAP_ENDINGS.freeplane] },
        { name: t('home-mindmap-filter-xmind'), extensions: [MINDMAP_ENDINGS.xmind] },
        { name: t('home-mindmap-filter-opml'), extensions: [MINDMAP_ENDINGS.opml] },
      ],
    });
    if (!path) return;
    await this.saveMindMapAt(p, path, here);
  }

  /**
   * Saves a project as a mind map at `path`, of the kind its ending says,
   * Freeplane's where it says none of theirs, and says what had no place.
   */
  async saveMindMapAt(p: ProjectInfo, path: string, here = false) {
    if (this.filing) return;
    // Not every system adds the ending to a name written without it.
    const end = MINDMAP_ENDINGS[kindOfPath(path)];
    const target = path.toLowerCase().endsWith(`.${end}`) ? path : `${path}.${end}`;
    this.filing = true;
    try {
      const open = here ? currentProject() : null;
      const left = await writeMindMap(p, target, open ? () => open.flush() : undefined);
      notifyOk(t('home-mindmap-saved', { name: p.name }));
      const lines = leftOutLines(left);
      // Told with the message before it, a line each.
      if (lines.length)
        for (const line of [t('home-mindmap-left-out-saving'), ...lines]) notify(line);
    } catch (error) {
      notifyError(t('home-mindmap-save-failed'), error);
    } finally {
      this.filing = false;
    }
  }

  /** Makes a new project of a project file the user chooses, and opens it. */
  async openFile() {
    if (this.filing) return;
    const path = await chooseFile({
      title: t('home-file-open-title'),
      multiple: false,
      filters: [{ name: t('home-file-filter'), extensions: [ENDING] }],
    });
    if (typeof path !== 'string') return;
    await this.makeOf(path, makeFromFile, t('home-file-open-failed'));
  }

  /** Makes a new project of an Org file the user chooses, and opens it. */
  async openOrg() {
    if (this.filing) return;
    const path = await chooseFile({
      title: t('home-org-open-title'),
      multiple: false,
      filters: [{ name: t('home-org-filter'), extensions: [ORG_ENDING] }],
    });
    if (typeof path !== 'string') return;
    await this.openOrgAt(path);
  }

  /**
   * Makes a new project of the Org file, or the folder that holds one, at `path`, and opens it. How many loose
   * citations it has is said, and they are gone through where the writer has said that those of a file are.
   */
  openOrgAt(path: string): Promise<void> {
    return this.makeOf(path, makeFromOrg, t('home-org-open-failed'), ({ info, loose }) => {
      if (!loose) return;
      notify(t('home-org-loose', { count: loose }));
      if (settings.value.found.goThrough) goThroughWhenOpen(info.id, PROJECT);
    });
  }

  /** Makes a new project of a mind map of another program the user chooses, and opens it. */
  async openMindMap() {
    if (this.filing) return;
    const path = await chooseFile({
      title: t('home-mindmap-open-title'),
      multiple: false,
      filters: [{ name: t('home-mindmap-filter'), extensions: OPENED_ENDINGS }],
    });
    if (typeof path !== 'string') return;
    await this.openMindMapAt(path);
  }

  /**
   * Makes a new project of the mind map at `path`, and opens it; what the
   * map holds that has no place in a project is told after.
   */
  openMindMapAt(path: string): Promise<void> {
    return this.makeOf(path, makeFromMindMap, t('home-mindmap-open-failed'), (made) => {
      const lines = leftOutLines(made.leftOut);
      if (lines.length) for (const line of [t('home-mindmap-left-out'), ...lines]) notify(line);
    });
  }

  /**
   * Makes a new project of the file at `path` by `maker`, asking what is
   * to be done with its works where something is to be chosen, and opens it.
   */
  async makeOf<M extends Made>(
    path: string,
    maker: (path: string, ask: Parameters<typeof makeFromFile>[1]) => Promise<M | null>,
    failed: string,
    after?: (made: M) => void,
  ) {
    if (this.filing) return;
    this.filing = true;
    try {
      const made = await maker(
        path,
        (name, works) =>
          new Promise((resolve) => {
            const choices: Record<string, FileChoice> = {};
            for (const w of works) {
              const choice = given(w.finding);
              if (choice) choices[w.id] = choice;
            }
            this.asking = { name, works, choices, resolve };
          }),
      );
      if (!made) return;
      const name = made.info.name;
      projectMade(
        made.info,
        made.added
          ? t('home-file-opened-added', { name, count: made.added })
          : t('home-file-opened', { name }),
      );
      if (made.problems.length)
        notify(t('home-file-problems', { count: made.problems.length }), made.problems.join('\n'));
      this.open(made.info);
      after?.(made);
    } catch (error) {
      notifyError(failed, error);
    } finally {
      this.asking = null;
      this.filing = false;
    }
  }

  // ---- the head of the list, and the start screen ----

  /** Reads the projects in the trash, for its count and the dialog. */
  async readTrash() {
    try {
      this.trash = await projectTrash();
    } catch (error) {
      console.error(error);
    }
  }

  /**
   * A document is made of a file, named after it, in the folder given or in
   * none: of the file that is chosen, or of one that was dropped. It opens on
   * its text.
   */
  async fromDocument(dropped?: string, folder: string | null = null) {
    // A mind map dropped is made a project of its own kind.
    if (dropped && isMindMapPath(dropped)) return this.openMindMapAt(dropped);
    // A project file is the project it holds.
    if (dropped && isProjectFile(dropped))
      return this.makeOf(dropped, makeFromFile, t('home-file-open-failed'));
    const path = dropped ?? (await chooseDocument());
    const brought = path ? await bringIn(path, null) : null;
    const made = brought?.project;
    if (!made) return;
    if (folder) await projects.moveToFolder(made.id, folder).catch(() => {});
    // The citations that were found in it are gone through when the project is open.
    if (brought.goThrough) goThroughWhenOpen(made.id, brought.top);
    router.go({ view: 'project', project: made.id, at: brought.top, mode: 'text' });
  }

  /** The menu of the plus at the head of the list: what is made, and what is joined or opened. */
  newMenu(anchor: HTMLElement, folder: string | null = null) {
    openMenu(
      anchor,
      [
        {
          label: t('home-new') + '…',
          icon: FilePlus,
          shortcut: keysFor('tree-new'),
          action: () => this.newProject(folder),
        },
        {
          label: t('home-new-folder'),
          icon: FolderPlus,
          shortcut: keysFor('tree-new-under'),
          action: () => this.newFolder(folder),
        },
        // A surface, named in its row among the surfaces and then shown.
        { label: t('surfaces-new'), icon: LayoutDashboard, action: () => surfaces.askNew() },
        { kind: 'separator' },
        { label: t('home-join') + '…', icon: Users, action: () => (this.joining = true) },
        {
          label: t('home-from-document'),
          icon: FileInput,
          action: () => void this.fromDocument(undefined, folder),
        },
        {
          label: t('home-file-open'),
          icon: FolderOpen,
          disabled: this.filing,
          action: () => void this.openFile(),
        },
        {
          label: t('home-org-open'),
          icon: FileText,
          disabled: this.filing,
          action: () => void this.openOrg(),
        },
        {
          label: t('home-mindmap-open'),
          icon: Network,
          disabled: this.filing,
          action: () => void this.openMindMap(),
        },
      ] satisfies MenuItem[],
      { align: 'start' },
    );
  }

  /** The menu of the ⋯ at the head of the list: the deleted projects, and the project of all the projects. */
  moreMenu(anchor: HTMLElement) {
    openMenu(
      anchor,
      [
        {
          label: t('home-deleted-projects', { count: this.trash.length }),
          icon: Trash2,
          disabled: !this.trash.length,
          action: () => (this.showTrash = true),
        },
        { label: t('home-map-menu'), icon: Waypoints, action: () => (this.mapping = true) },
        { kind: 'separator' },
        {
          label: t('home-new-window'),
          icon: AppWindow,
          action: () => void newWindow().catch((e) => notifyError(t('home-failed'), e)),
        },
      ] satisfies MenuItem[],
      { align: 'start' },
    );
  }

  /** Answers what was asked of the works of a project file: the choices, or nothing to make nothing. */
  answer(choices: Record<string, FileChoice> | null) {
    const asking = this.asking;
    this.asking = null;
    asking?.resolve(choices);
  }

  /** Makes the project a favourite, or takes it off the favourites. */
  favouriteItem(p: ProjectInfo): MenuItem {
    const on = projects.isFavourite(p.id);
    return {
      label: on ? t('home-favourite-remove') : t('home-favourite-add'),
      icon: Star,
      action: () =>
        void projects
          .setFavourite(p.id, !on)
          .catch((error) => notifyError(t('home-failed'), error)),
    };
  }

  /**
   * The menu of a project: open it, beside what is shown, close
   * it, fold its tree; rename, its Document properties, copy, its history, save it, share it; move it
   * among the folders; delete it. A project shown in a side (`place.shown`) is
   * not opened again from here; it is renamed in its own element, and its
   * sides close before it goes to the trash.
   */
  items(p: ProjectInfo, place: ProjectPlace = {}): MenuItem[] {
    const shown = place.shown ?? [];
    const here = shown.includes(p.id);
    const { beside, close } = place;
    return [
      {
        label: t('home-open'),
        icon: SquareArrowOutUpRight,
        hint: here ? t('home-open-now') : undefined,
        disabled: here,
        action: () => this.open(p),
      },
      ...(beside && !here
        ? [
            {
              label: t('home-open-beside'),
              icon: Columns2,
              action: () => beside(p.id),
            } as MenuItem,
          ]
        : []),
      {
        label: t('home-open-window'),
        icon: AppWindow,
        action: () =>
          void newWindow(formatRoute({ view: 'project', project: p.id })).catch((e) =>
            notifyError(t('home-failed'), e),
          ),
      },
      ...(close && here
        ? [{ label: t('home-close'), icon: X, action: () => close(p.id) } as MenuItem]
        : []),
      ...foldItem(place.fold),
      this.favouriteItem(p),
      { kind: 'separator' },
      {
        label: t('home-menu-rename'),
        icon: Pencil,
        action: () => (place.rename ? place.rename() : this.rename(p)),
      },
      {
        label: t('about-menu'),
        icon: FileCog,
        // Of the document whole. One that is not shown is opened, and the window with it.
        action: () => {
          aboutDocumentUi.wanted = p.id;
          if (!here) this.open(p);
        },
      },
      { label: t('home-menu-duplicate'), icon: Copy, action: () => this.duplicate(p) },
      ...copyToSurface({ kind: 'documents', ids: [p.id] }),
      { label: t('home-menu-history'), icon: History, action: () => (this.earlier = p) },
      {
        label: t('home-menu-save-file'),
        icon: FileDown,
        disabled: this.filing,
        action: () => void this.saveAsFile(p, here),
      },
      {
        label: t('home-menu-save-org'),
        icon: FolderDown,
        disabled: this.filing,
        action: () => void this.saveAsOrg(p, here),
      },
      {
        label: t('home-menu-save-mindmap'),
        icon: Network,
        disabled: this.filing,
        action: () => void this.saveAsMindMap(p, here),
      },
      ...(place.share
        ? [{ label: t('home-share'), icon: Users, action: () => place.share?.(p.id) } as MenuItem]
        : []),
      { kind: 'separator' },
      ...this.moveItems(p),
      { kind: 'separator' },
      {
        label: t('common-delete'),
        icon: Trash2,
        danger: true,
        action: () => void this.remove(p),
      },
    ];
  }
}
