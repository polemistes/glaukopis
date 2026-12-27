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
 * This is for the cuts that are taken in together. What is taken in later is
 * added to the document that was made of them (`cuts.ts`).
 *
 * What is looked through is the document as it stands in the change under
 * way, not the records read of it, so that several cuts of one series taken
 * in at once come together as well.
 */

import { str } from '$lib/project/model/origins';
import type { SnippetTree } from './tree/snippets.svelte';

/** The key a snippet or a stack keeps its series under. */
const SERIES = 'series';

/**
 * Lays an element just made of a cut in its series, within the change that
 * made it: at the end of the stack of the series where there is one; with
 * the first cut, where it lies alone, in a new stack named `name` where the
 * first lay; else alone, keeping its series. The series is kept on the
 * element of the first cut while it has nothing under it, and on the stack
 * once there is one (the tree of Snippets, stage 5 of the plan of a general
 * writing program). Gives what the cut now stands as: the stack, or the
 * element itself.
 */
export function inSeries(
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
