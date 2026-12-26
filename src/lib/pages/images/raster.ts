/** The file of an image on the pages that has dots, by which a colour of it can be seen through (`crates/pages/src/read/cleared.rs`). */

import type { Project } from '$lib/project/model/project.svelte';
import type { Way } from '../ways';

/** The file of an image that is taken; nothing of a drawing, which has no dots to be seen through. */
export function rasterOf(project: Project, way: Way | null | undefined) {
  const { kind, place } = way?.thing ?? {};
  if (kind !== 'picture' || !place?.element) return null;
  const [block] = project.thingAt(place.element, place.steps);
  if (block?.kind !== 'figure' || !block.file || block.extension.toLowerCase() === 'svg')
    return null;
  return { file: block.file, extension: block.extension };
}
