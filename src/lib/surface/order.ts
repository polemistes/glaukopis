/**
 * The surface of an element as a project holds it (`layout.ts`): the tree,
 * the places kept with each element (`surface`) and the sizes kept with what
 * lies there (`card`); and the order it is read in, for what is done to what
 * is chosen on a surface where the view is not at hand, as Snippets' page
 * joins and stacks what is chosen.
 */

import type { Project } from '$lib/project/model/project.svelte';
import { laySurface, readOrder, sizeOfThing, type Box, type SurfaceSource } from './layout';

/** What the layout reads of a project, for the surface of `at`; with `frames`, what stands under it are folders. */
export function sourceOf(project: Project, at: string, frames = false): SurfaceSource {
  const tree = project.tree();
  return {
    at,
    under: (id) => tree.children.get(id) ?? [],
    placed: (on, id) => project.node(on)?.surface[id] ?? null,
    sizeOf: (id) => project.node(id)?.card,
    frames,
  };
}

export function surfaceOrderOf(project: Project, at: string, frames = false): string[] {
  const source = sourceOf(project, at, frames);
  return readOrder(laySurface(source), source.under);
}

/** What is placed on the surface of an element, each by its place and its size, as a project holds them. */
export function placedBoxes(project: Project, on: string): Box[] {
  const tree = project.tree();
  const surface = project.node(on)?.surface ?? {};
  return (tree.children.get(on) ?? []).flatMap((id) => {
    const at = surface[id];
    if (!at) return [];
    const holds = tree.children.get(id) ?? [];
    return [{ ...at, ...sizeOfThing(holds.length > 0, holds.length, project.node(id)?.card) }];
  });
}
