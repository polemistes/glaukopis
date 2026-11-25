/**
 * Photographs made smaller on the phone before they go into the store
 * (stage 5 of `docs/plans/snippets-and-stacks.md`, *Photographs on the
 * phone*), where the phone's setting says so: a JPEG of the longest side and
 * the quality it says, turned upright as the photograph was to be seen,
 * never larger than it was. It reaches photographs only, a JPEG, a HEIC and
 * their like, by their kind: a PNG, as a screenshot is, is kept as it came,
 * since its letters would blur; so is whatever the phone cannot read, and a
 * photograph that is not larger than the setting already. The photograph as
 * it came is not kept: that is the point of it.
 *
 * It is done in the page, by the web view's own reading of images
 * (`createImageBitmap`, with the orientation taken from the image) and a
 * canvas, before any of the file is sent. What the photograph says of itself
 * is read first, by the core, from its head, sent alone (`factsOfHead`), and
 * kept with the snippet of the smaller one, which says nothing of itself.
 *
 * And the name of a photograph the camera screen took.
 */

import { notebookTakeFacts, notebookTakePiece, type NotebookFacts } from '$lib/api/notebook';
import { settings, type PhonePhotographs } from '$lib/state/settings.svelte';
import { toBase64 } from '$lib/util/base64';
import { fileEnding } from '$lib/util/file-name';
import { newId } from '$lib/util/id';

const two = (n: number) => String(n).padStart(2, '0');

/** The name of the `n`th photograph taken at `at`: `photograph-2026-11-25-143207-1.jpg`. */
export function photographName(at: Date, n: number): string {
  const day = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
  const time = `${two(at.getHours())}${two(at.getMinutes())}${two(at.getSeconds())}`;
  return `photograph-${day}-${time}-${n}.jpg`;
}

/** The kinds of the files that are photographs, by what the system says of them. */
const PHOTOGRAPH_TYPES = new Set(['image/jpeg', 'image/pjpeg', 'image/heic', 'image/heif']);
/** The same, by the ending of their names, where the system says no kind. */
const PHOTOGRAPH_ENDINGS = new Set(['jpg', 'jpeg', 'jpe', 'jfif', 'heic', 'heif']);

/** Whether a file is a photograph the setting reaches: by its kind, else by the ending of its name. */
export function isPhotograph(file: File): boolean {
  if (file.type) return PHOTOGRAPH_TYPES.has(file.type.toLowerCase());
  return PHOTOGRAPH_ENDINGS.has(fileEnding(file.name));
}

/** The size of a picture of `width` by `height` made smaller to `longest` on its longest side; none where it is not larger than that. */
export function smallerSize(
  width: number,
  height: number,
  longest: number,
): { width: number; height: number } | null {
  const now = Math.max(width, height);
  if (!(now > longest) || longest <= 0) return null;
  const scale = longest / now;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** A name with the ending of a JPEG in the place of its own. */
export function jpegName(name: string): string {
  const base = name.replace(/\.[^./\\]*$/, '') || 'photograph';
  return `${base}.jpg`;
}

/**
 * The picture of a file as the web view reads it, upright, drawn smaller
 * as a JPEG of `quality` (1 to 100); none where it cannot be read, or is not
 * larger than `longest`.
 */
export async function drawSmaller(
  file: Blob,
  longest: number,
  quality: number,
): Promise<Blob | null> {
  let picture: ImageBitmap;
  try {
    picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return null;
  }
  try {
    const size = smallerSize(picture.width, picture.height, longest);
    if (!size) return null;
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const drawing = canvas.getContext('2d');
    if (!drawing) return null;
    drawing.imageSmoothingEnabled = true;
    drawing.imageSmoothingQuality = 'high';
    drawing.drawImage(picture, 0, 0, size.width, size.height);
    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality / 100),
    );
  } finally {
    picture.close?.();
  }
}

/**
 * The file as the setting would have it: a photograph made smaller, as a
 * JPEG named as it was with the ending of one; anything else, and what the
 * phone cannot read or need not make smaller, the file as it came.
 */
export async function madeSmaller(
  file: File,
  setting: PhonePhotographs = settings.value.phonePhotographs,
  draw: typeof drawSmaller = drawSmaller,
): Promise<File> {
  if (!setting.smaller || !isPhotograph(file)) return file;
  const blob = await draw(file, setting.longest, setting.quality).catch(() => null);
  if (!blob) return file;
  return new File([blob], jpegName(file.name || 'photograph'), {
    type: 'image/jpeg',
    lastModified: file.lastModified,
  });
}

/** How much of the head of a photograph is sent to be read: its Exif stands at its beginning, and is at most 64 kB. */
export const HEAD = 256 * 1024;

/**
 * What a photograph says of itself, read by the core from its head alone,
 * under the photograph's name; none where it could not be read.
 */
export async function factsOfHead(file: File): Promise<NotebookFacts | null> {
  const ticket = newId();
  const name = file.name || 'photograph.jpg';
  try {
    const head = new Uint8Array(await file.slice(0, HEAD).arrayBuffer());
    await notebookTakePiece(ticket, name, toBase64(head));
    return await notebookTakeFacts(ticket, name);
  } catch (error) {
    console.warn('what a photograph says of itself could not be read', error);
    return null;
  }
}

/** A photograph the camera screen took, the `n`th, as a file named by when it was taken, made smaller where the setting says so. */
export async function photographFile(blob: Blob, n: number, at = new Date()): Promise<File> {
  const file = new File([blob], photographName(at, n), { type: blob.type || 'image/jpeg' });
  return madeSmaller(file);
}
