/**
 * The surface of an element as a project holds it (`layout.ts`): the tree,
 * the one map of places kept with the element whose surface it is
 * (`surface`) and the sizes kept with what lies there (`card`); and the
 * order it is read in, for what is done to what is chosen on a surface where
 * the view is not at hand, as Snippets' page joins and stacks what is chosen.
 */

import type { Project } from '$lib/project/model/project.svelte';
import { laySurface, readOrder, sizeOfThing, type Box, type SurfaceSource } from './layout';
import { shapeOf } from './shapes.svelte';

/**
 * What the layout reads of a project, for the surface of `at`; with
 * `folders`, what stands under it are folders; `waits` false where what has
 * no place does not wait on it; `footed` says whether a card says at its
 * foot where it is kept, which whoever shows the surface knows.
 */
export function sourceOf(
  project: Project,
  at: string,
  folders = false,
  waits = true,
  footed?: SurfaceSource['footed'],
): SurfaceSource {
  const tree = project.tree();
  return {
    at,
    under: (id) => tree.children.get(id) ?? [],
    parentOf: (id) => tree.parent.get(id),
    places: project.node(at)?.surface ?? {},
    sizeOf: (id) => project.node(id)?.card,
    pictureOf: (id) => shapeOf(project, id),
    footed,
    folders,
    waits,
  };
}

export function surfaceOrderOf(project: Project, at: string, folders = false): string[] {
  const source = sourceOf(project, at, folders);
  return readOrder(laySurface(source), source.under);
}

/** Everything placed on the surface of an element but one, each by its place and its size, as a project holds them. */
export function placedBoxes(project: Project, on: string, except?: string): Box[] {
  return laySurface(sourceOf(project, on))
    .things.filter((t) => t.id !== except)
    .map((t) => ({
      ...t.at,
      width: t.width,
      height: t.height,
    }));
}

/**
 * The size of something as it lies on a surface, as a project holds it: a
 * card that is a picture by its picture, without the line of where it is
 * kept, which only whoever shows the surface knows of.
 */
export function sizeIn(project: Project, id: string): { width: number; height: number } {
  const holds = project.tree().children.get(id) ?? [];
  const stack = holds.length > 0;
  return sizeOfThing(
    stack,
    holds.length,
    project.node(id)?.card,
    stack ? null : shapeOf(project, id),
  );
}
