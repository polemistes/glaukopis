/**
 * The rows of Snippets in the list at the left (record 0159): its own row,
 * and under it, where it is unfolded, its folders in their order, each with
 * how many snippets it holds, and under each folder that is not folded the
 * stacks that lie loose in it, by name. A folder of Snippets is what was
 * called a box: an element directly under the top of the tree of Snippets.
 * Pure, so that it can be tested without the interface.
 */

import type { BoxRecord, SnippetRecord, StackRecord } from '$lib/notebook/model/types';

/** The key of the row of Snippets among the rows of the list. */
export const SNIPPETS_KEY = 's:snippets';
/** The key of a folder of Snippets among the rows of the list. */
export const folderKey = (id: string) => `sf:${id}`;
/** The key of a stack of Snippets among the rows of the list. */
export const stackKey = (id: string) => `ss:${id}`;

/** What a key of the list names of Snippets: its row, a folder or a stack; none where it names none of them. */
export function snippetsThing(
  key: string,
): { kind: 'snippets' } | { kind: 'folder'; id: string } | { kind: 'stack'; id: string } | null {
  if (key === SNIPPETS_KEY) return { kind: 'snippets' };
  if (key.startsWith('sf:')) return { kind: 'folder', id: key.slice(3) };
  if (key.startsWith('ss:')) return { kind: 'stack', id: key.slice(3) };
  return null;
}

export type SnippetsRow =
  | {
      kind: 'folder';
      key: string;
      folder: BoxRecord;
      /** How many snippets it holds, those in its stacks too. */
      count: number;
      /** Whether it has stacks to show under it. */
      holds: boolean;
      /** Whether its stacks are shown under it. */
      open: boolean;
    }
  | { kind: 'stack'; key: string; stack: StackRecord; folder: string };

/** What the rows are read from: the folders, snippets and stacks of the tree of Snippets. */
export interface SnippetsSource {
  boxes: readonly BoxRecord[];
  snippets: ReadonlyMap<string, SnippetRecord>;
  stacks: ReadonlyMap<string, StackRecord>;
}

/**
 * The rows under the row of Snippets: each folder in its order, and under
 * it, unless it is folded (`folded`, by id), its loose stacks sorted by
 * their names as `compare` sorts them.
 */
export function snippetsRows(
  source: SnippetsSource,
  folded: ReadonlySet<string>,
  name: (stack: StackRecord) => string,
  compare: (a: string, b: string) => number,
): SnippetsRow[] {
  const counts = new Map<string, number>();
  for (const s of source.snippets.values()) counts.set(s.box, (counts.get(s.box) ?? 0) + 1);
  const stacksOf = new Map<string, StackRecord[]>();
  for (const s of source.stacks.values()) {
    if (s.in !== null) continue;
    const list = stacksOf.get(s.box);
    if (list) list.push(s);
    else stacksOf.set(s.box, [s]);
  }
  for (const list of stacksOf.values())
    list.sort((a, b) => compare(name(a), name(b)) || (a.id < b.id ? -1 : 1));

  const rows: SnippetsRow[] = [];
  for (const folder of source.boxes) {
    const stacks = stacksOf.get(folder.id) ?? [];
    const open = stacks.length > 0 && !folded.has(folder.id);
    rows.push({
      kind: 'folder',
      key: folderKey(folder.id),
      folder,
      count: counts.get(folder.id) ?? 0,
      holds: stacks.length > 0,
      open,
    });
    if (open)
      for (const stack of stacks)
        rows.push({ kind: 'stack', key: stackKey(stack.id), stack, folder: folder.id });
  }
  return rows;
}

/**
 * The stack at the top of a stack, at any depth: of a stack opened alone,
 * the one that stands in the list, which is marked in its place.
 */
export function topStack(
  stacks: ReadonlyMap<string, StackRecord>,
  id: string | null,
): string | null {
  let at = id ? stacks.get(id) : undefined;
  const seen = new Set<string>();
  while (at?.in && !seen.has(at.id)) {
    seen.add(at.id);
    at = stacks.get(at.in);
  }
  return at?.id ?? null;
}
