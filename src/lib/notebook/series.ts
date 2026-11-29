/**
 * The cuts of one marked area of a page, laid in one stack
 * (`docs/plans/snippets-and-stacks.md`, stage 5, *The same area again*).
 * The plugin for Firefox gives every cut of an area it marked the same
 * series, the first and each cut again; here they come together.
 *
 * The first cut of a series lies alone, as any part of a page cut as a
 * picture does, and keeps its series (a key `series` on the snippet). The
 * second makes a stack where the first lay, named by the page's title, of
 * the first and itself; the stack keeps the series from then on, and the
 * first gives it up. Each later cut goes to the end of that stack. So a cut
 * made once is no stack of one, and a stack taken apart or deleted is not
 * gathered again: a later cut of its series begins anew.
 *
 * What is looked through is the document as it stands in the change under
 * way, not the records read of it, so that several cuts of one series taken
 * in at once come together as well.
 */

import { generateKeyBetween } from 'fractional-indexing';
import { str } from '$lib/project/model/origins';
import type { Notebook } from './model/notebook.svelte';
import { SnippetTree, type Snippets } from './tree/snippets.svelte';

/** The key a snippet or a stack keeps its series under. */
const SERIES = 'series';

/** The stack that keeps a series; none where none does. */
function stackOf(nb: Notebook, series: string): string | null {
  for (const [id, stack] of nb.yStacks) if (stack.get(SERIES) === series) return id;
  return null;
}

/** The first cut of a series, lying alone with it; none where there is none. */
function firstOf(nb: Notebook, series: string, but: string): string | null {
  for (const [id, snippet] of nb.ySnippets)
    if (id !== but && snippet.get(SERIES) === series) return id;
  return null;
}

/** Puts a snippet made in this change at the end of a stack, after all that lies in it, with the stack's box. */
function atEnd(nb: Notebook, stack: string, id: string) {
  const into = nb.yStacks.get(stack);
  const part = nb.ySnippets.get(id);
  if (!into || !part) return;
  let last: string | null = null;
  for (const map of [nb.ySnippets, nb.yStacks])
    for (const [other, value] of map) {
      if (other === id || value.get('in') !== stack) continue;
      const order = str(value.get('order'));
      if (order && (last === null || order > last)) last = order;
    }
  part.set('in', stack);
  part.set('order', generateKeyBetween(last, null));
  part.delete('at');
  const box = str(into.get('box'));
  if (box) part.set('box', box);
  else part.delete('box');
}

/**
 * Lays a snippet just made of a cut in its series, within the change that
 * made it: at the end of the stack of the series where there is one; with
 * the first cut, where it lies alone, in a new stack named `name` where the
 * first lay; else alone, keeping its series. Gives what the cut now stands
 * as: the stack, or the snippet itself.
 */
export function inSeries(
  nb: Snippets,
  id: string,
  series: string,
  stackOptions: { name: string; made: string; id?: string },
): string {
  if (nb instanceof SnippetTree) return inSeriesOfTree(nb, id, series, stackOptions);
  if (!series || !nb.ySnippets.has(id)) return id;
  return nb.transact(() => {
    const kept = stackOf(nb, series);
    if (kept) {
      atEnd(nb, kept, id);
      return kept;
    }
    const first = firstOf(nb, series, id);
    const firstMap = first ? nb.ySnippets.get(first) : undefined;
    if (!first || !firstMap) {
      nb.ySnippets.get(id)!.set(SERIES, series);
      return id;
    }
    firstMap.delete(SERIES);
    const lies = str(firstMap.get('in'));
    // The first was put in a stack by the writer since: the series goes on there.
    if (lies && nb.yStacks.has(lies)) {
      nb.yStacks.get(lies)!.set(SERIES, series);
      atEnd(nb, lies, id);
      return lies;
    }
    const box = str(firstMap.get('box'));
    const stack = nb.addStack({ ...stackOptions, ...(box ? { box } : {}) });
    const made = nb.yStacks.get(stack)!;
    made.set(SERIES, series);
    const at = firstMap.get('at');
    if (at && typeof at === 'object') made.set('at', { ...(at as object) });
    nb.layInStack(stack, [first, id]);
    return stack;
  });
}

/**
 * The same in the tree of Snippets (stage 5 of the plan of a general writing
 * program): the series kept on the element of the first cut while it has
 * nothing under it, and on the stack once there is one.
 */
function inSeriesOfTree(
  tree: SnippetTree,
  id: string,
  series: string,
  stackOptions: { name: string; made: string; id?: string },
): string {
  const nodes = tree.project.yNodes;
  if (!series || !nodes.has(id)) return id;
  return tree.transact(() => {
    const holdsAny = (x: string) => [...nodes.values()].some((n) => n.get('parent') === x);
    let kept: string | null = null;
    let first: string | null = null;
    for (const [other, n] of nodes) {
      if (other === id || n.get(SERIES) !== series) continue;
      if (holdsAny(other)) kept ??= other;
      else first ??= other;
    }
    if (kept) {
      tree.putInStack([id], kept);
      return kept;
    }
    const firstMap = first ? nodes.get(first) : undefined;
    if (!first || !firstMap) {
      nodes.get(id)!.set(SERIES, series);
      return id;
    }
    firstMap.delete(SERIES);
    // The first was put in a stack by the writer since: the series goes on there.
    const lies = str(firstMap.get('parent'));
    if (tree.stacks.has(lies)) {
      nodes.get(lies)!.set(SERIES, series);
      tree.putInStack([id], lies);
      return lies;
    }
    const stack = tree.stack([first, id], { id: stackOptions.id });
    if (!stack) return id;
    tree.renameStack(stack, stackOptions.name || tree.newName(stackOptions.made));
    const made = nodes.get(stack)!;
    made.set('made', stackOptions.made);
    made.set(SERIES, series);
    return stack;
  });
}
