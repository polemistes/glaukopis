/**
 * The rows of Snippets in the list at the left (record 0159, and
 * `docs/plans/the-surface-filled-from-the-list.md`, part 1): its own row,
 * and under it, where it is unfolded, its folders in their order, each with
 * how many snippets it holds; under each folder unfolded by hand the stacks
 * that lie loose in it, by name, and after them its loose snippets in the
 * order Snippets' own list has them; under each stack unfolded by hand what
 * it holds, in its own order, to any depth. A snippet's or a stack's row
 * says whether it lies on the surface itself. A folder of Snippets is what
 * was called a box: an element directly under the top of the tree of
 * Snippets. Pure, so that it can be tested without the interface.
 */

import type { BoxRecord, SnippetRecord, StackRecord } from '$lib/notebook/model/types';

/** The key of the row of Snippets among the rows of the list. */
export const SNIPPETS_KEY = 's:snippets';
/** The key of a folder of Snippets among the rows of the list. */
export const folderKey = (id: string) => `sf:${id}`;
/** The key of a stack of Snippets among the rows of the list. */
export const stackKey = (id: string) => `ss:${id}`;
/** The key of a snippet among the rows of the list. */
export const snippetKey = (id: string) => `sn:${id}`;

/** What a key of the list names of Snippets: its row, a folder, a stack or a snippet; none where it names none of them. */
export function snippetsThing(
  key: string,
):
  | { kind: 'snippets' }
  | { kind: 'folder'; id: string }
  | { kind: 'stack'; id: string }
  | { kind: 'snippet'; id: string }
  | null {
  if (key === SNIPPETS_KEY) return { kind: 'snippets' };
  if (key.startsWith('sf:')) return { kind: 'folder', id: key.slice(3) };
  if (key.startsWith('ss:')) return { kind: 'stack', id: key.slice(3) };
  if (key.startsWith('sn:')) return { kind: 'snippet', id: key.slice(3) };
  return null;
}

export type SnippetsRow =
  | {
      kind: 'folder';
      key: string;
      folder: BoxRecord;
      /** How many snippets it holds, those in its stacks too. */
      count: number;
      /** Whether it has stacks or loose snippets to show under it. */
      holds: boolean;
      /** Whether they are shown under it. */
      open: boolean;
    }
  | {
      kind: 'stack';
      key: string;
      stack: StackRecord;
      /** The key of the row it stands under: its folder's, or its stack's. */
      parent: string;
      /** How deep it stands: 2 directly under a folder. */
      depth: number;
      /** Whether it holds anything to show under it. */
      holds: boolean;
      open: boolean;
      /** Whether it lies on the surface itself. */
      lies: boolean;
    }
  | {
      kind: 'snippet';
      key: string;
      snippet: SnippetRecord;
      parent: string;
      depth: number;
      lies: boolean;
    };

/** What the rows are read from: the folders, snippets and stacks of the tree of Snippets. */
export interface SnippetsSource {
  boxes: readonly BoxRecord[];
  snippets: ReadonlyMap<string, SnippetRecord>;
  stacks: ReadonlyMap<string, StackRecord>;
}

/** How the rows are made: the names of stacks and how they sort, and the order of a folder's loose snippets. */
export interface RowsOrder {
  name: (stack: StackRecord) => string;
  compare: (a: string, b: string) => number;
  /** The order of loose snippets, as Snippets' own list sorts them. */
  snippets: (a: SnippetRecord, b: SnippetRecord) => number;
}

/** Stacks in the order their rows stand: by their names, and of two of one name the same one first always. */
const byName = (order: RowsOrder) => (a: StackRecord, b: StackRecord) =>
  order.compare(order.name(a), order.name(b)) || (a.id < b.id ? -1 : 1);

/**
 * What lies loose in a folder, by id, in the order its rows stand under it:
 * its stacks, then its snippets. What a folder dragged onto the surface, or
 * spread out there, is laid out as.
 */
export function looseIn(source: SnippetsSource, folder: string, order: RowsOrder): string[] {
  const loose = <T extends { in: string | null; box: string }>(all: Iterable<T>) =>
    [...all].filter((s) => s.in === null && s.box === folder);
  return [
    ...loose(source.stacks.values()).sort(byName(order)),
    ...loose(source.snippets.values()).sort(order.snippets),
  ].map((s) => s.id);
}

/**
 * The rows under the row of Snippets: each folder in its order, and under
 * each one unfolded by hand (`unfolded`, by id, folders and stacks alike)
 * its loose stacks sorted by their names and then its loose snippets; under
 * each stack unfolded what it holds, its snippets and then its stacks.
 * Only what is unfolded is gone through: a folder of thousands folded costs
 * the counting of them alone.
 */
export function snippetsRows(
  source: SnippetsSource,
  unfolded: ReadonlySet<string>,
  order: RowsOrder,
): SnippetsRow[] {
  const counts = new Map<string, number>();
  const looseIn = new Map<string, SnippetRecord[]>();
  for (const s of source.snippets.values()) {
    counts.set(s.box, (counts.get(s.box) ?? 0) + 1);
    if (s.in !== null) continue;
    const list = looseIn.get(s.box);
    if (list) list.push(s);
    else looseIn.set(s.box, [s]);
  }
  const stacksOf = new Map<string, StackRecord[]>();
  for (const s of source.stacks.values()) {
    if (s.in !== null) continue;
    const list = stacksOf.get(s.box);
    if (list) list.push(s);
    else stacksOf.set(s.box, [s]);
  }

  const rows: SnippetsRow[] = [];
  const seen = new Set<string>();
  const addSnippet = (snippet: SnippetRecord, parent: string, depth: number) =>
    rows.push({
      kind: 'snippet',
      key: snippetKey(snippet.id),
      snippet,
      parent,
      depth,
      lies: snippet.at !== null,
    });
  const addStack = (stack: StackRecord, parent: string, depth: number) => {
    if (seen.has(stack.id)) return;
    seen.add(stack.id);
    const holds = stack.snippets.length + stack.stacks.length > 0;
    const open = holds && unfolded.has(stack.id);
    const key = stackKey(stack.id);
    rows.push({ kind: 'stack', key, stack, parent, depth, holds, open, lies: stack.at !== null });
    if (!open) return;
    for (const id of stack.snippets) {
      const snippet = source.snippets.get(id);
      if (snippet) addSnippet(snippet, key, depth + 1);
    }
    for (const id of stack.stacks) {
      const inner = source.stacks.get(id);
      if (inner) addStack(inner, key, depth + 1);
    }
  };

  for (const folder of source.boxes) {
    const stacks = stacksOf.get(folder.id) ?? [];
    const loose = looseIn.get(folder.id) ?? [];
    const holds = stacks.length + loose.length > 0;
    const open = holds && unfolded.has(folder.id);
    const key = folderKey(folder.id);
    rows.push({
      kind: 'folder',
      key,
      folder,
      count: counts.get(folder.id) ?? 0,
      holds,
      open,
    });
    if (!open) continue;
    stacks.sort(byName(order));
    for (const stack of stacks) addStack(stack, key, 2);
    for (const snippet of [...loose].sort(order.snippets)) addSnippet(snippet, key, 2);
  }
  return rows;
}
