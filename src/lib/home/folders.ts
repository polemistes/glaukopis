/**
 * The list of all projects, in folders: the rows it shows, one
 * for each folder that is open and each project, in the order they stand.
 * Pure, so that it can be tested without the interface.
 */

import { INBOX, type Folder, type ProjectInfo } from '$lib/api/projects';
import { byName } from '$lib/ui/tree-menu';
import { FAVOURITES } from '$lib/sides/list.svelte';
import { parentOf, folderOf } from '$lib/ui/folders';

export interface FolderRow {
  kind: 'folder';
  folder: Folder;
  depth: number;
  /** The projects in it, and in the folders under it. */
  projects: number;
  /** Whether its folders and projects are shown under it. */
  open: boolean;
  /** Whether anything lies in it. */
  holds: boolean;
}

export interface ProjectRow {
  kind: 'project';
  project: ProjectInfo;
  depth: number;
  /** A row under the heading of the favourites, not the project's row in the tree. */
  favourite?: true;
}

/** The heading of the favourite projects, at the top of the list. */
export interface FavouritesRow {
  kind: 'favourites';
  /** At the top, always. */
  depth: 0;
  /** Whether the favourites are shown under it. */
  open: boolean;
  /** How many favourites are under it. */
  count: number;
}

export type Row = FavouritesRow | FolderRow | ProjectRow;

/** A row's key in the list: `h:` the heading of the favourites, `v:` a favourite, `f:` a folder, `p:` a project. */
export function rowKey(row: Row): string {
  if (row.kind === 'favourites') return `h:${FAVOURITES}`;
  if (row.kind === 'folder') return `f:${row.folder.id}`;
  return row.favourite ? `v:${row.project.id}` : `p:${row.project.id}`;
}

export interface RowsOptions {
  /** The folders that are closed, by id, and `FAVOURITES` where the favourites are. */
  collapsed: ReadonlySet<string>;
  /** The favourite projects, by id, in the order they were made favourites. */
  favourites?: readonly string[];
  /** Words a project's name must hold to be shown; nothing shows all. */
  filter?: string;
  /** How the projects in each folder are sorted: by name from A to Z where nothing is said. */
  sort?: ProjectsSort;
}

/** What the projects of the list are sorted by, and which way. */
export interface ProjectsSort {
  by: 'name' | 'changed';
  /** By name from Z to A, or the last changed first. */
  descending: boolean;
}

/** The order of the projects of one folder: by name, or by when each was last changed, the name telling those of one time apart. */
export function projectOrder(sort: ProjectsSort): (a: ProjectInfo, b: ProjectInfo) => number {
  const way = sort.descending ? -1 : 1;
  if (sort.by === 'name') return (a, b) => way * byName(a, b);
  return (a, b) =>
    way * (a.modified < b.modified ? -1 : a.modified > b.modified ? 1 : 0) || byName(a, b);
}

/**
 * The rows of the list: first the Inbox with what is in it; then the
 * favourites under their heading, in the order they were made favourites;
 * then under each folder its folders, by name, then its projects, as `sort`
 * says, by name where it says nothing. With a filter, only the projects
 * whose name holds the words, and the folders they are in, open.
 */
export function rows(folders: Folder[], projects: ProjectInfo[], options: RowsOptions): Row[] {
  const filter = options.filter?.trim().toLocaleLowerCase() ?? '';
  const matches = (p: ProjectInfo) => !filter || p.name.toLocaleLowerCase().includes(filter);
  const inFolder = new Map<string | null, ProjectInfo[]>();
  for (const p of projects) {
    if (!matches(p)) continue;
    const id = folderOf(folders, p);
    const list = inFolder.get(id);
    if (list) list.push(p);
    else inFolder.set(id, [p]);
  }
  const order = projectOrder(options.sort ?? { by: 'name', descending: false });
  for (const list of inFolder.values()) list.sort(order);

  // How many projects each folder holds, with those of the folders under it.
  const counts = new Map<string, number>();
  const count = (id: string): number => {
    const known = counts.get(id);
    if (known !== undefined) return known;
    let n = inFolder.get(id)?.length ?? 0;
    for (const f of folders) if (parentOf(folders, f) === id) n += count(f.id);
    counts.set(id, n);
    return n;
  };

  const out: Row[] = [];
  /** A folder's row, and under it, where it is open, what is in it. */
  const folderRow = (f: Folder, depth: number) => {
    const projectsIn = count(f.id);
    if (filter && !projectsIn) return;
    const holds = projectsIn > 0 || folders.some((x) => parentOf(folders, x) === f.id);
    const open = filter ? true : !options.collapsed.has(f.id);
    out.push({ kind: 'folder', folder: f, depth, projects: projectsIn, open, holds });
    if (open) walk(f.id, depth + 1);
  };
  const walk = (parent: string | null, depth: number) => {
    const children = folders.filter((f) => parentOf(folders, f) === parent).sort(byName);
    // The Inbox stands first of all, before the favourites: it is not among the folders of the top.
    for (const f of children) if (f.id !== INBOX || parent !== null) folderRow(f, depth);
    for (const p of inFolder.get(parent) ?? []) out.push({ kind: 'project', project: p, depth });
  };
  const inbox = folders.find((f) => f.id === INBOX);
  if (inbox) folderRow(inbox, 0);

  const byId = new Map(projects.map((p) => [p.id, p]));
  const favourites = (options.favourites ?? [])
    .map((id) => byId.get(id))
    .filter((p): p is ProjectInfo => !!p && matches(p));
  if (favourites.length) {
    const open = filter ? true : !options.collapsed.has(FAVOURITES);
    out.push({ kind: 'favourites', depth: 0, open, count: favourites.length });
    if (open)
      for (const p of favourites)
        out.push({ kind: 'project', project: p, depth: 1, favourite: true });
  }
  walk(null, 0);
  return out;
}
