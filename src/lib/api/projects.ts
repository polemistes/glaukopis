/** Projects on disk. Mirrors `src-tauri/src/commands/projects.rs`. */

import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { fromBase64 } from '$lib/util/base64';
import { call, inTauri, withHead } from './backend';
import type { Certainty, Person, Reason, Reference, SummaryLite } from './library';

export interface MapInfo {
  id: string;
  name: string;
  elements: number;
}

/** How a project is shared. What admits this copy to the server is not told to the interface. */
export interface Sharing {
  server: string;
  room: string;
  owner: boolean;
  /** Who this copy is among the collaborators. Not there for the owner. */
  member?: string;
}

export interface ProjectInfo {
  id: string;
  name: string;
  description: string;
  created: string;
  modified: string;
  maps: MapInfo[];
  words: number;
  references: number;
  /** The pictures the project uses, by the names the store keeps them by. */
  pictures?: string[];
  /** The files of the fonts it carries, by their hashes. Not there for a project that carries none. */
  fonts?: string[];
  /** The files of the profiles of printing presses it carries, by their hashes. Not there for a project that carries none. */
  profiles?: string[];
  /**
   * The references the project cites, by their ids. Not there for a project
   * last saved before this was kept.
   */
  cited?: string[];
  sharing?: Sharing;
  /** The folder the project is in on this computer. Not there for one in no folder. */
  folder?: string;
  view?: unknown;
  /** The sources of the project: the tabs of its file side (ADR 0072), as `viewer/sources.ts` reads them. */
  sources?: unknown;
}

/** A folder of projects, on this computer alone (ADR 0031). It may lie in another. */
/**
 * The id of the Inbox: the folder that is always among the folders, at the
 * top, the same on every computer, in which what comes from outside is put
 * as documents. The core keeps it there and refuses to rename, move or
 * delete it (`INBOX` in `crates/core/src/projects.rs`).
 */
export const INBOX = 'inbox';

export interface Folder {
  id: string;
  name: string;
  parent?: string;
  /** Sorts among its siblings as a string. */
  order: string;
  /** Whether the list shows it unfolded when the application starts: folded where this is not said. */
  open?: boolean;
}

/**
 * The three forms of the page of projects: the last used, as cards; all of
 * them, as a list in folders; and all of them as a map around the owl.
 */
/** The forms of the page of projects; the owl map, once a third, is a place of its own. */
export type ProjectsShown = 'recent' | 'list';

export interface ProjectSummary {
  name?: string;
  maps: MapInfo[];
  words: number;
  references: number;
  pictures?: string[];
  fonts?: string[];
  profiles?: string[];
  cited?: string[];
}

export interface LoadedProject {
  info: ProjectInfo;
  state: Uint8Array | null;
  updates: Uint8Array[];
}

export interface HistoryEntry {
  id: string;
  time: string;
  size: number;
}

export interface Trashed {
  entry: string;
  info: ProjectInfo;
}

export const projectList = () => call<ProjectInfo[]>('project_list');
/** Makes a project, in a folder where one is given. */
export const projectCreate = (name: string, id?: string, folder?: string | null) =>
  call<ProjectInfo>('project_create', { name, id: id ?? null, folder: folder ?? null });
/** Says when a project was made and last changed: a time as the core writes them, of a thing collected before it was a document. */
export const projectDate = (id: string, made: string) =>
  call<ProjectInfo>('project_date', { id, made });
export const projectRename = (id: string, name: string) =>
  call<ProjectInfo>('project_rename', { id, name });
export const projectDescribe = (id: string, description: string) =>
  call<ProjectInfo>('project_describe', { id, description });
export const projectDelete = (id: string) => call<void>('project_delete', { id });
export const projectTrash = () => call<Trashed[]>('project_trash');
export const projectRestore = (entry: string) => call<ProjectInfo>('project_restore', { entry });
export const projectPurge = (entry: string) => call<void>('project_purge', { entry });
export const projectCopyFromHistory = (id: string, entry: string, name: string) =>
  call<ProjectInfo>('project_copy_from_history', { id, entry, name });
export const projectDuplicate = (id: string, name: string) =>
  call<ProjectInfo>('project_duplicate', { id, name });
/**
 * A project as it is on disk. It comes as bytes, as `project_load` in
 * `commands/projects.rs` writes them: parts each with its length before it
 * (four bytes, least first), what is known of it in JSON, its state, which is
 * empty where there is none, and the number of changes and the changes.
 */
export async function projectLoad(id: string): Promise<LoadedProject> {
  const bytes = new Uint8Array(await call<ArrayBuffer>('project_load', { id }));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 0;
  const number = () => {
    const n = view.getUint32(at, true);
    at += 4;
    return n;
  };
  const part = () => {
    const n = number();
    at += n;
    return bytes.subarray(at - n, at);
  };
  const info = JSON.parse(new TextDecoder().decode(part())) as ProjectInfo;
  const state = part();
  const updates = Array.from({ length: number() }, part);
  return { info, state: state.length ? state : null, updates };
}

/** A batch of changes: made here or received from another, and when, in milliseconds since 1970. */
export const projectAppend = (
  id: string,
  update: Uint8Array,
  here = true,
  time?: number,
  quiet = false,
) => call<void>('project_append', withHead({ id, here, time: time ?? null, quiet }, update));
/** Keeps the whole document among the project's earlier versions, whatever was kept just before. */
export const projectKeepVersion = (id: string, whole: Uint8Array) =>
  call<void>('project_keep_version', withHead({ id }, whole));
/** A change to a project as another window wrote it: the update of its document, in base64. */
export interface ProjectUpdate {
  id: string;
  update: string;
}

/**
 * Listens for what another window of this program writes into a project
 * (ADR 0085). The shell passes it to every window but the one that wrote
 * it, so this window listens as itself. Gives what ends the listening.
 */
export async function onProjectUpdate(
  heard: (id: string, update: Uint8Array) => void,
): Promise<() => void> {
  if (!inTauri) return () => {};
  return getCurrentWebviewWindow().listen<ProjectUpdate>('project-update', (e) =>
    heard(e.payload.id, fromBase64(e.payload.update)),
  );
}

/** With `keep`, where the project's full history is on, the log is kept in it. */
export const projectSaveState = (
  id: string,
  document: Uint8Array,
  summary: ProjectSummary | null,
  keep = false,
) => call<ProjectInfo>('project_save_state', withHead({ id, summary, keep }, document));
export const projectSaveView = (id: string, view: unknown) =>
  call<void>('project_save_view', { id, view });

/** The sources of a project as they were kept (ADR 0072); null where none were. */
export const projectSources = (id: string) => call<unknown>('project_sources', { id });
/** Keeps the sources of a project, on this computer alone. */
export const projectSaveSources = (id: string, sources: unknown) =>
  call<void>('project_save_sources', { id, sources });
/** Where things came from, kept on this computer where it does not follow the project (record 0148); null where nothing is. */
export const projectKept = (id: string) => call<unknown>('project_kept', { id });
/** Keeps where things came from for a project on this computer; null where nothing is to be kept. */
export const projectSaveKept = (id: string, kept: unknown) =>
  call<void>('project_save_kept', { id, kept });
export const foldersList = () => call<Folder[]>('folders_list');
/** The favourite projects, by id, in the order they were made favourites. */
export const favouritesList = () => call<string[]>('favourites_list');
/** Makes a project a favourite or takes it off; returns the favourites. */
export const favouriteSet = (id: string, on: boolean) =>
  call<string[]>('favourite_set', { id, on });

/** A place on the map of the projects, from what holds the thing put there. */
export interface Place {
  x: number;
  y: number;
}
/** Where folders and projects were put by hand on the map of the projects, by key. */
export const owlPlaces = () => call<Record<string, Place>>('owl_places');
/** Puts things on the map of the projects, or (null) lets them be placed by themselves; returns all places. */
export const owlPlacesSet = (changes: Record<string, Place | null>) =>
  call<Record<string, Place>>('owl_places_set', { changes });
/** Makes a folder; under the id given, where one is made again as it was. */
export const folderCreate = (name: string, parent: string | null, id?: string) =>
  call<Folder>('folder_create', { name, parent, id: id ?? null });
export const folderRename = (id: string, name: string) =>
  call<Folder>('folder_rename', { id, name });
/** Whether the list shows the folder unfolded when the application starts. */
export const folderSetOpen = (id: string, open: boolean) =>
  call<Folder>('folder_set_open', { id, open });
/** Refused where the folder would lie under itself. */
export const folderMove = (id: string, parent: string | null) =>
  call<Folder>('folder_move', { id, parent });
/** What was in the folder moves up to where it was. */
export const folderDelete = (id: string) => call<void>('folder_delete', { id });
export const projectMoveToFolder = (id: string, folder: string | null) =>
  call<ProjectInfo>('project_move_to_folder', { id, folder });
/** With a kind, remembers which form of the page is shown; without, says which was remembered. */
export const projectsShown = (kind?: ProjectsShown) =>
  call<ProjectsShown>('projects_shown', { kind: kind ?? null });
export const projectHistory = (id: string) => call<HistoryEntry[]>('project_history', { id });
export const projectHistoryState = (id: string, entry: string) =>
  call<string>('project_history_state', { id, entry });

// ---- a project as one file (ADR 0036): see `commands/projectfile.rs` ----

/** What a project file says of itself. */
export interface ProjectFileManifest {
  format: number;
  name: string;
  description: string;
  /** When it was written. */
  written: string;
  /** By which version of the application. */
  app: string;
}

/** What a project file says before its document, as `project_file_read` gives it. */
export interface ProjectFileHead {
  manifest: ProjectFileManifest;
  /** How many of its pictures the store did not have. */
  pictures: number;
}

/** A project file as it was read: its pictures are in the store already. */
export interface ProjectFile {
  manifest: ProjectFileManifest;
  /** How many of its pictures the store did not have. */
  pictures: number;
  /** The document, as one state. */
  state: Uint8Array;
}

/** A work as the document keeps it: what of a `RefRecord` the core reads. */
export interface WorkRecord {
  id: string;
  key: string;
  type: string;
  fields: Record<string, string>;
  names: Record<string, Person[]>;
}

/** What a work of a project file is to the library. */
export type Finding =
  | { kind: 'same' }
  | { kind: 'differs'; library: SummaryLite }
  | { kind: 'new' }
  | {
      kind: 'alike';
      /** The library's entry. */
      id: string;
      library: SummaryLite;
      certainty: Certainty;
      reasons: Reason[];
      /** Whether the file's id is that of an entry merged into it. */
      merged: boolean;
      /** What the library's entry would gain from the file's. */
      gains: string[];
    };

export interface FoundWork {
  id: string;
  /** The work as the file has it. */
  file: SummaryLite;
  finding: Finding;
}

/**
 * What is done with a work that is asked about. Of one whose id the library
 * has, and that differs: the library's is kept, the file's taken in, or both
 * kept. Of one that is alike: the library's is cited, or the file's added.
 */
export type FileChoice = 'library' | 'file' | 'both' | 'cite' | 'another';

export interface SettledWork {
  /** Its id in the file. */
  from: string;
  /** The id it is cited by now. */
  to: string;
  /** The library's entry, as it is now. */
  reference: Reference | null;
}

export interface FileSettlement {
  settled: SettledWork[];
  added: string[];
  changed: string[];
  problems: string[];
}

export interface ProjectFileWriting {
  name: string;
  description: string;
  /** The pictures the figures show, by their hash. */
  pictures: string[];
  /** The files of the fonts that the document carries, by their hash. */
  fonts: string[];
  /** The works cited. */
  records: WorkRecord[];
  /**
   * The form of the texts the document holds (`editor/form.ts`). The file
   * is written in it, so that a version that does not know the form refuses
   * the file, and does not open it and lose what it does not know.
   */
  form: number;
}

/** Writes a project file of a document, at `path`. */
export const projectFileWrite = (path: string, writing: ProjectFileWriting, state: Uint8Array) =>
  call<void>('project_file_write', withHead({ path, ...writing }, state));

/**
 * Reads a project file, and takes its pictures into the store. It comes as
 * `project_file_read` writes it: what it says, in JSON, and the document,
 * each with its length before it (four bytes, least first).
 */
export async function projectFileRead(path: string): Promise<ProjectFile> {
  const bytes = new Uint8Array(await call<ArrayBuffer>('project_file_read', { path }));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 0;
  const part = () => {
    const n = view.getUint32(at, true);
    at += 4 + n;
    return bytes.subarray(at - n, at);
  };
  const head = JSON.parse(new TextDecoder().decode(part())) as ProjectFileHead;
  return { ...head, state: part() };
}

/**
 * Writes the readable copy of a project (ADR 0041): its Org form, the works
 * it cites as BibLaTeX and the pictures it shows. Into the project's own
 * folder, by its id, or into a folder the writer chose.
 */
export const projectReadableWrite = (
  place: { id: string } | { path: string },
  readable: { pictures: string[]; records: ProjectFileWriting['records'] },
  org: string,
) =>
  call<void>(
    'project_readable_write',
    withHead({ ...place, ...readable }, new TextEncoder().encode(org)),
  );

/** An Org file read back, with the works beside it, each by its key, and how many pictures the store did not have. */
export interface ReadOrg {
  org: string;
  records: ProjectFileWriting['records'];
  pictures: number;
}

/** Reads an Org file, or the folder that holds `project.org`; its pictures are taken into the store. */
export const projectReadableRead = (path: string) =>
  call<ReadOrg>('project_readable_read', { path });

/** What each work a project file cites is to the library. */
export const projectFileReferences = (records: WorkRecord[]) =>
  call<FoundWork[]>('project_file_references', { records });

/** Brings the works into the library as was chosen; what is not chosen is as the core chooses. */
export const projectFileSettle = (records: WorkRecord[], choices: Record<string, FileChoice>) =>
  call<FileSettlement>('project_file_settle', { records, choices });
