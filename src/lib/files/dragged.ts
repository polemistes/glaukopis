/**
 * The images that are dragged: those of the pane of a document's images, and of files from the list of
 * the files those that are images. A PDF, or a file of another kind, is not one.
 */

import type { DragPayload } from '$lib/ui/drag.svelte';
import { PICTURES_DRAGGED } from './pictures.svelte';
import { FILES_DRAGGED, files } from './store.svelte';

/** By their hashes, in the order they were chosen; none where no image is dragged. */
export function imagesDragged({ kind, data }: DragPayload): string[] {
  if (kind !== PICTURES_DRAGGED && kind !== FILES_DRAGGED) return [];
  const hashes = data as string[];
  return kind === PICTURES_DRAGGED
    ? hashes
    : hashes.filter((hash) => files.get(hash)?.kind === 'picture');
}
