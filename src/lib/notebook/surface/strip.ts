/**
 * Which snippets and stacks stand in the strip of a surface, and which lie
 * on its ground (`Strip.svelte`). What is dragged from the strip is dragged
 * as snippets are anywhere (`../dragged.ts`).
 */

import type { SnippetRecord, StackRecord } from '../model/types';

/**
 * The snippets of a box that lie loose in it, newest first, parted into those
 * whose cards lie on its surface (the oldest first, so that the newest lie on
 * top) and those that stand in the strip (the newest first). Those that lie
 * in a stack are the stack's.
 */
export function partSnippets(
  list: SnippetRecord[],
  box: string,
): { placed: SnippetRecord[]; unplaced: SnippetRecord[] } {
  const placed: SnippetRecord[] = [];
  const unplaced: SnippetRecord[] = [];
  for (const snippet of list) {
    if (snippet.box !== box || snippet.in !== null) continue;
    if (snippet.at) placed.push(snippet);
    else unplaced.push(snippet);
  }
  return { placed: placed.reverse(), unplaced };
}

/**
 * The stacks of a box that lie loose in it, parted as its snippets are: those
 * whose columns lie on its surface (the oldest first) and those that stand
 * at its edge (the newest first).
 */
export function partStacks(
  stacks: Iterable<StackRecord>,
  box: string,
): { placed: StackRecord[]; unplaced: StackRecord[] } {
  const placed: StackRecord[] = [];
  const unplaced: StackRecord[] = [];
  for (const stack of stacks) {
    if (stack.box !== box || stack.in !== null) continue;
    if (stack.at) placed.push(stack);
    else unplaced.push(stack);
  }
  const older = (a: StackRecord, b: StackRecord) =>
    a.made === b.made ? (a.id < b.id ? -1 : 1) : a.made < b.made ? -1 : 1;
  return { placed: placed.sort(older), unplaced: unplaced.sort((a, b) => older(b, a)) };
}

/** What stands at the edge of a surface: a snippet, or a stack with its name and count. */
export type EdgeItem =
  | { kind: 'snippet'; id: string; snippet: SnippetRecord }
  | { kind: 'stack'; id: string; stack: StackRecord };

/** The snippets and stacks at the edge of a surface, one list, the newest first. */
export function edgeOf(
  snippets: readonly SnippetRecord[],
  stacks: readonly StackRecord[],
): EdgeItem[] {
  const items: (EdgeItem & { made: string })[] = [
    ...snippets.map((snippet) => ({
      kind: 'snippet' as const,
      id: snippet.id,
      snippet,
      made: snippet.made,
    })),
    ...stacks.map((stack) => ({ kind: 'stack' as const, id: stack.id, stack, made: stack.made })),
  ];
  return items
    .sort((a, b) => (a.made === b.made ? (a.id < b.id ? 1 : -1) : a.made < b.made ? 1 : -1))
    .map(({ made: _made, ...item }) => item as EdgeItem);
}
