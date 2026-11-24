/**
 * The rows of the list of snippets (`SnippetList.svelte`), with stacks among
 * them (`docs/plans/snippets-and-stacks.md`, stage 2): a stack is a row with
 * its name and how many it holds, opened and closed where it stands, what it
 * holds under it set in, its snippets and then its stacks, in their order.
 * Where the list is searched, filtered or narrowed by tags, it is flat, as
 * it was before stacks: every snippet found, each saying on its line the
 * stack it lies in.
 */

import { nameOrder } from './model/names';
import type { SnippetRecord, StackRecord } from './model/types';

export type ListRow =
  | {
      kind: 'snippet';
      id: string;
      snippet: SnippetRecord;
      /** How far it is set in: 0 for one that lies loose. */
      depth: number;
      /** In a flat list, the stack it lies in; none where it lies loose, or the list is not flat. */
      inStack: StackRecord | null;
    }
  | { kind: 'stack'; id: string; stack: StackRecord; depth: number; open: boolean };

/** What the rows are read from: the snippets and stacks of the notebook. */
export interface RowSource {
  snippets: ReadonlyMap<string, SnippetRecord>;
  stacks: ReadonlyMap<string, StackRecord>;
}

/** Newest first, ties by id, as the list of snippets stands. */
function newestFirst(a: { made: string; id: string }, b: { made: string; id: string }): number {
  return a.made === b.made ? (a.id < b.id ? 1 : -1) : a.made < b.made ? 1 : -1;
}

/** By name, the numbers in names as numbers (`names.ts`); of one name, the newest first. */
function byName(
  a: { name: string; made: string; id: string },
  b: { name: string; made: string; id: string },
): number {
  return nameOrder.compare(a.name, b.name) || newestFirst(a, b);
}

/**
 * The rows of the list. `shown` is what the list shows of the snippets, the
 * newest first. Flat, each is a row. Else the loose ones of them stand with
 * the stacks that lie loose in the box in view (`box`; in every box where it
 * is none), the newest first, each stack that is open (`open`) followed by
 * what it holds. With `byName`, what stands at the top, or in a flat list
 * every snippet, is sorted by name instead; what a stack holds stands in
 * its order.
 */
export function listRows(
  source: RowSource,
  shown: readonly SnippetRecord[],
  options: { flat: boolean; box: string | null; open: ReadonlySet<string>; byName?: boolean },
): ListRow[] {
  if (options.flat)
    return (options.byName ? [...shown].sort(byName) : shown).map((snippet) => ({
      kind: 'snippet',
      id: snippet.id,
      snippet,
      depth: 0,
      inStack: snippet.in !== null ? (source.stacks.get(snippet.in) ?? null) : null,
    }));
  const tops: (SnippetRecord | StackRecord)[] = shown.filter((n) => n.in === null);
  for (const stack of source.stacks.values())
    if (stack.in === null && (options.box === null || stack.box === options.box)) tops.push(stack);
  tops.sort(options.byName ? byName : newestFirst);
  const rows: ListRow[] = [];
  const seen = new Set<string>();
  const addStack = (stack: StackRecord, depth: number) => {
    if (seen.has(stack.id)) return;
    seen.add(stack.id);
    const open = options.open.has(stack.id);
    rows.push({ kind: 'stack', id: stack.id, stack, depth, open });
    if (!open) return;
    for (const id of stack.snippets) {
      const snippet = source.snippets.get(id);
      if (snippet) rows.push({ kind: 'snippet', id, snippet, depth: depth + 1, inStack: null });
    }
    for (const id of stack.stacks) {
      const inner = source.stacks.get(id);
      if (inner) addStack(inner, depth + 1);
    }
  };
  for (const top of tops) {
    if ('pieces' in top)
      rows.push({ kind: 'snippet', id: top.id, snippet: top, depth: 0, inStack: null });
    else addStack(top, 0);
  }
  return rows;
}
