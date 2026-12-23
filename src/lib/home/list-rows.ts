/**
 * The rows of the list at the left as they stand, worked out from what is
 * known and not read from what is drawn: of a folder of
 * thousands only the rows in view are drawn (`rows-in-view.svelte.ts`), so
 * the keys go about the rows as they are known here, and the list knows
 * where each row begins without having drawn it.
 *
 * A row of the list is a folder, a project, a favourite or the heading of
 * the favourites, each as high as the others; a project whose tree is
 * unfolded has the rows of its elements under it, which belong to its row:
 * they are drawn with it, and counted into its height. Pure, so that it can
 * be tested without the interface.
 */

import type { ProjectInfo } from '$lib/api/projects';
import type { Tree } from '$lib/project/model/tree';
import { PROJECT } from '$lib/project/model/types';
import { rowKey, type Row } from './folders';
import { FAVOURITES } from '$lib/sides/list.svelte';
import type { ListRow } from './list-keys';

/** How high a row of the list is, in pixels: a folder, a project, a favourite. */
export const ROW = 28;
/** How high the row of an element under a project is, and what is said where a tree has no rows. */
export const ELEMENT_ROW = 24;

/** The tree that stands under the row of a project. */
export interface TreeUnder {
  tree: Tree;
  /** Whether the project is shown in a side: its elements move as in its map. */
  live: boolean;
  /** Whether what is under an element is shown. */
  unfolded: (id: string) => boolean;
}

/** What the rows are worked out from, beside the rows themselves. */
export interface Stands {
  /** The folder a folder lies in, where that is a folder that exists. */
  folderOver: (folder: string) => string | null;
  /** The folder a project lies in, where that is a folder that exists. */
  folderOf: (project: ProjectInfo) => string | null;
  /** Whether a folder can be renamed, deleted and moved: every folder but the one that is always there, the Inbox. */
  folderChangeable: (folder: string) => boolean;
  /** Whether the tree of a project stands under its row. */
  unfolded: (project: string) => boolean;
  /** The tree under a project's row; none while it is being read, or where it cannot be. */
  treeOf: (project: string) => TreeUnder | null;
  /** Whether the list chooses rather than opens: nothing in it is changed. */
  choosing: boolean;
}

/** The rows of the list as they stand. */
export interface Standing {
  /** The rows as the keys go about them, top to bottom: those of the elements under a project too. */
  rows: ListRow[];
  /**
   * Where each row of the list begins, in pixels from the first, and after
   * the last, where the list ends: one more than there are rows. The rows
   * of the elements under a project are part of its row.
   */
  tops: number[];
  /** The place of each row among the rows of the list, by its key; of an element's row, the place of its project's. */
  at: Map<string, number>;
}

const favouritesKey = `h:${FAVOURITES}`;

/** The row of an element, by the project it is of. */
export const elementKey = (project: string, id: string) => `e:${project}/${id}`;

/** The project an element's row is of, by the key of the row; none for another row. */
export function projectOfElement(key: string): string | null {
  if (!key.startsWith('e:')) return null;
  const cut = key.indexOf('/');
  return cut < 0 ? null : key.slice(2, cut);
}

/** The rows of the elements under a project, those under an unfolded one after it, top to bottom. */
function elementRows(project: string, under: TreeUnder, out: ListRow[]): number {
  let count = 0;
  const walk = (ids: readonly string[]) => {
    for (const id of ids) {
      const children = under.tree.children.get(id) ?? [];
      const holds = children.length > 0;
      const open = holds && under.unfolded(id);
      const over = under.tree.parent.get(id) ?? PROJECT;
      out.push({
        key: elementKey(project, id),
        kind: 'element',
        parent: over === PROJECT ? `p:${project}` : elementKey(project, over),
        holds,
        unfolded: open,
        changeable: false,
        own: under.live,
      });
      count++;
      if (open) walk(children);
    }
  };
  walk(under.tree.children.get(PROJECT) ?? []);
  return count;
}

/** The rows of the list as they stand, with where each begins. */
export function standing(rows: readonly Row[], stands: Stands): Standing {
  const out: ListRow[] = [];
  const tops: number[] = [];
  const at = new Map<string, number>();
  let top = 0;
  rows.forEach((row, index) => {
    tops.push(top);
    top += ROW;
    const key = rowKey(row);
    at.set(key, index);
    if (row.kind === 'favourites') {
      out.push({
        key: favouritesKey,
        kind: 'folder',
        parent: null,
        holds: true,
        unfolded: row.open,
        changeable: false,
        own: false,
      });
      return;
    }
    if (row.kind === 'folder') {
      const over = stands.folderOver(row.folder.id);
      out.push({
        key,
        kind: 'folder',
        parent: over ? `f:${over}` : null,
        holds: row.holds,
        unfolded: row.open,
        changeable: stands.folderChangeable(row.folder.id),
        own: false,
      });
      return;
    }
    if (row.favourite) {
      out.push({
        key,
        kind: 'project',
        parent: favouritesKey,
        holds: false,
        unfolded: false,
        changeable: false,
        own: false,
      });
      return;
    }
    const id = row.project.id;
    const folder = stands.folderOf(row.project);
    const unfolded = stands.unfolded(id);
    out.push({
      key,
      kind: 'project',
      parent: folder ? `f:${folder}` : null,
      holds: true,
      unfolded,
      changeable: !stands.choosing,
      own: false,
    });
    if (!unfolded) return;
    const under = stands.treeOf(id);
    const before = out.length;
    const count = under ? elementRows(id, under, out) : 0;
    for (let i = before; i < out.length; i++) at.set(out[i].key, index);
    // A tree with no rows says so in one line: that it is empty, is being read, or cannot be.
    top += Math.max(1, count) * ELEMENT_ROW;
  });
  tops.push(top);
  return { rows: out, tops, at };
}
