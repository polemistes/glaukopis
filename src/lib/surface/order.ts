/**
 * The order a surface is read in, from the tree and the places alone
 * (`layout.ts`, `readOrder`): what was placed from the top down and from the
 * left, then the row of what was not, each followed by what it holds. For
 * what is done to what is chosen on a surface where the view is not at
 * hand, as Snippets' page joins and stacks what is chosen.
 */

import type { Project } from '$lib/project/model/project.svelte';
import { laySurface, readOrder } from './layout';

export function surfaceOrderOf(project: Project, at: string): string[] {
  const tree = project.tree();
  const under = (id: string) => tree.children.get(id) ?? [];
  const placed = project.node(at)?.surface ?? {};
  const laid = laySurface({
    top: under(at),
    under,
    placed: (id) => placed[id] ?? null,
    heightOf: () => undefined,
    widthOf: (id) => project.node(id)?.card.width,
    folded: (id) => !!project.node(id)?.collapsed,
  });
  return readOrder(laid, under);
}
