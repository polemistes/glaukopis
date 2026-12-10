/**
 * What things of a surface are dragged off it as
 * (`docs/plans/the-inbox-and-surfaces.md`, stage 2, *Off a surface*): the
 * surface's own document and the ids of the topmost of what is dragged, each
 * going with all that stands under it. The rows of the list at the left take
 * it: onto a document's row or an element's row it is copied there, onto a
 * folder's row it is a new document in that folder. Nothing is ever moved
 * off a surface: whoever takes it copies.
 */

import type { Project } from '$lib/project/model/project.svelte';
import type { DragPayload } from '$lib/ui/drag.svelte';

/** The kind of the drag of things off a surface. */
export const SURFACE_THINGS = 'surface-things';

export interface SurfaceThings {
  /** The surface's own document. */
  project: Project;
  /** The topmost of what is dragged, in the order the surface is read. */
  ids: string[];
}

/** The drag of things off a surface. */
export function surfaceThings(
  project: Project,
  ids: readonly string[],
  label: string,
): DragPayload {
  return { kind: SURFACE_THINGS, data: { project, ids: [...ids] } satisfies SurfaceThings, label };
}

/** The things of a surface dragged, where that is what is dragged; none else. */
export function draggedSurfaceThings(payload: DragPayload): SurfaceThings | null {
  if (payload.kind !== SURFACE_THINGS) return null;
  const data = payload.data as Partial<SurfaceThings> | null;
  if (!data?.project || !Array.isArray(data.ids)) return null;
  const ids = data.ids.filter((id): id is string => typeof id === 'string');
  return ids.length ? { project: data.project, ids } : null;
}
