/**
 * Folders in their tree, of the documents as of the files: which lies in which. Pure, so that it can be
 * tested without the interface.
 */

import type { Folder, ProjectInfo } from '$lib/api/projects';
import { inTreeOrder } from './tree-menu';

/** What lies in another of its kind, or at the top: a folder, or a collection. */
export interface Lying {
  id: string;
  parent?: string | null;
}

/** The parent of a folder, where that is a folder that exists; else the top. */
export function parentOf(folders: readonly Lying[], folder: Lying): string | null {
  const parent = folder.parent ?? null;
  return parent && folders.some((f) => f.id === parent) ? parent : null;
}

/** The folder a project is in, where that is a folder that exists; else none. */
export function folderOf(folders: Folder[], project: ProjectInfo): string | null {
  const folder = project.folder ?? null;
  return folder && folders.some((f) => f.id === folder) ? folder : null;
}

/**
 * Of some projects and folders, those that lie in no folder among them: a
 * folder moved takes what is in it along, so what is in it is not moved
 * out of it on its own, as the elements of a map move by their topmost.
 */
export function topmost<T extends { projects: string[]; folders: string[] }>(
  folders: Folder[],
  list: ProjectInfo[],
  things: T,
): T {
  const byId = new Map(folders.map((f) => [f.id, f]));
  const chosen = new Set(things.folders);
  /** Whether a folder above, from the parent given up, is among those chosen; a folder is not above itself. */
  const under = (parent: string | null | undefined, self?: string) => {
    const seen = new Set<string>(self ? [self] : []);
    for (let at = parent ?? null; at && byId.has(at) && !seen.has(at);) {
      if (chosen.has(at)) return true;
      seen.add(at);
      at = byId.get(at)!.parent ?? null;
    }
    return false;
  };
  const projectsById = new Map(list.map((p) => [p.id, p]));
  return {
    ...things,
    folders: things.folders.filter((id) => !under(byId.get(id)?.parent, id)),
    projects: things.projects.filter((id) => !under(projectsById.get(id)?.folder)),
  };
}

/** The folder and every folder under it, by id. */
export function descendants(folders: Folder[], id: string): Set<string> {
  const out = new Set<string>([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const f of folders) {
      const parent = f.parent ?? null;
      if (parent && out.has(parent) && !out.has(f.id)) {
        out.add(f.id);
        grew = true;
      }
    }
  }
  return out;
}

/**
 * The folder and every folder it lies in, by id, the innermost first: what
 * must be open for what is in it to be seen. None for the top, or a folder
 * that is gone.
 */
export function ancestors(folders: readonly Lying[], id: string | null): string[] {
  const out: string[] = [];
  let at = id ? folders.find((f) => f.id === id) : undefined;
  while (at && !out.includes(at.id)) {
    out.push(at.id);
    const parent = parentOf(folders, at);
    at = parent ? folders.find((f) => f.id === parent) : undefined;
  }
  return out;
}

/** The folders a folder may be moved into: every other that does not lie under it. */
export function foldersOpenTo(folders: Folder[], id: string): Folder[] {
  const under = descendants(folders, id);
  return folders.filter((f) => !under.has(f.id));
}

/** The names of a folder and of those it lies in, the outermost first: "Greek / Epic". */
export function pathOf(folders: Folder[], id: string): string {
  const names: string[] = [];
  let at: Folder | undefined = folders.find((f) => f.id === id);
  let steps = 0;
  while (at && steps++ <= folders.length) {
    names.unshift(at.name);
    const parent = parentOf(folders, at);
    at = parent ? folders.find((f) => f.id === parent) : undefined;
  }
  return names.join(' / ');
}

/**
 * The folders in their tree, the outermost first and each before what lies
 * in it, with their depth: for a menu that lists them.
 */
export function folderTree(folders: Folder[]): { folder: Folder; depth: number }[] {
  return inTreeOrder(folders).map(({ node, depth }) => ({ folder: node, depth }));
}
