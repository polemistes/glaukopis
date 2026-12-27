/**
 * What is dragged from the lists of files: the images, of the pane of a document's images too, and the documents,
 * whose text is read as it is brought in. A PDF is neither.
 */

import type { FileView } from '$lib/api/files';
import { isDocumentPath, isPlainTextPath } from '$lib/api/imported';
import type { DragPayload } from '$lib/ui/drag.svelte';
import { PICTURES_DRAGGED } from './pictures.svelte';
import { FILES_DRAGGED, files } from './store.svelte';

/** The images, by their hashes, in the order they were chosen; none where no image is dragged. */
export function imagesDragged({ kind, data }: DragPayload): string[] {
  if (kind !== PICTURES_DRAGGED && kind !== FILES_DRAGGED) return [];
  const hashes = data as string[];
  return kind === PICTURES_DRAGGED
    ? hashes
    : hashes.filter((hash) => files.get(hash)?.kind === 'picture');
}

/** What is dragged along with images, for one who takes the images; nothing where that is all, or no image is among it. */
export function besidesImages(payload: DragPayload): DragPayload | null {
  const images = imagesDragged(payload);
  if (!images.length) return null;
  const others = (payload.data as string[]).filter((hash) => !images.includes(hash));
  return others.length ? { ...payload, data: others } : null;
}

/** The files of the library that are dragged and are read as documents, as those that are dropped from the desktop are. */
export function documentsDragged({ kind, data }: DragPayload): FileView[] {
  if (kind !== FILES_DRAGGED) return [];
  return (data as string[]).flatMap((hash) => {
    const file = files.get(hash);
    const read = file?.exists && (isDocumentPath(file.path) || isPlainTextPath(file.path));
    return read ? [file] : [];
  });
}
