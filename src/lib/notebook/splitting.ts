/**
 * An image snippet split in two (the plan
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, stages 4 and
 * 5): the core made two images of the image of a snippet (a scan of two
 * facing pages), and the snippet **becomes two in its place**, in the order
 * the writer chose: in its stack, after the place it held, or where it lay
 * loose, on its own card's place and beside it. They are named as it with
 * *1* and *2* after (*Page 12* gives *Page 12 1* and *Page 12 2*, which
 * stays clear whichever page comes first), and they have its sources and
 * what is known of it, and its tags; the words read in the image are not
 * carried to them, since they were of the image as it was. One step of undo
 * brings the one snippet back.
 *
 * What is made of one snippet that is split is the same in the batch of the
 * images of a stack (`splitting-pages.ts`): `addHalf`.
 */

import type { FileView } from '$lib/api/files';
import { fileEnding } from '$lib/util/file-name';
import type { SnippetTree } from './tree/snippets.svelte';
import type { About, SnippetRecord } from './model/types';

/** An image the core made of half a snippet's image, as the interface needs it. */
export type Half = Pick<FileView, 'hash' | 'name' | 'width' | 'height' | 'alt'>;

/** The names of the two snippets made of one that is split: its name with 1 and 2 after. */
export function halfNames(name: string): [string, string] {
  return [`${name} 1`, `${name} 2`];
}

/**
 * What is known of a snippet, as it stays known of its half: all of it, but
 * for what was of the whole image. A photograph held sideways says so by its
 * Exif; the halves are made upright, and say nothing of the kind. How large
 * the image is, as it was kept, is that of the half.
 */
export function aboutOfHalf(about: About, half: Half): About {
  const rest = { ...about };
  delete rest.turned;
  delete rest.pixels;
  if (half.width && half.height) rest.pixels = { width: half.width, height: half.height };
  return rest;
}

/**
 * Makes the image snippet of one half of the snippet `from`, to be called
 * inside a change: the notebook holds the file of the half as one made from
 * the image of `from`, with its source, and the snippet has the sources, the
 * tags and the box of `from` and what is known of it. Placed as `place`
 * says. Gives its id.
 */
export function addHalf(
  notebook: SnippetTree,
  from: SnippetRecord,
  half: Half,
  name: string,
  place: { at?: SnippetRecord['at']; width?: number | null; after?: string; box?: string },
): string {
  const whole = from.image!;
  const source = notebook.files.get(whole.hash)?.source ?? null;
  const extension = fileEnding(half.name);
  notebook.holdFile({ hash: half.hash, name: half.name, extension, madeFrom: whole.hash }, source);
  return notebook.addImageSnippet(
    { hash: half.hash, extension, name: half.name, ...(half.alt ? { alt: half.alt } : {}) },
    {
      name,
      made: from.made,
      box: place.box ?? from.box,
      ...(place.at !== undefined ? { at: place.at } : {}),
      ...(place.width !== undefined ? { width: place.width } : {}),
      ...(place.after ? { after: place.after } : {}),
      tags: from.tags,
      seen: from.seen,
      sources: from.sources.filter((s): s is string => s !== null),
      about: aboutOfHalf(from.about, half),
    },
  );
}

/**
 * The image snippet `id` made two, in its place, with the two images the
 * core made of its image, given in the order they are to be read: a step of
 * undo of its own. Gives the ids of the two, in that order; none where
 * there is no image snippet of that id.
 *
 * Each is made in a change of its own, so that the second can lie after the
 * first, which the notebook knows only once the change that made it has
 * ended; the checkpoints before and after make them one step.
 */
export function replaceByHalves(
  notebook: SnippetTree,
  id: string,
  halves: readonly [Half, Half],
): [string, string] | null {
  const snippet = notebook.snippets.get(id);
  if (!snippet || snippet.kind !== 'image' || !snippet.image) return null;
  const [one, two] = halfNames(snippet.name);
  notebook.checkpoint();
  // The first lies where the snippet lay: after it in its stack, else on its place on the surface.
  const first = addHalf(
    notebook,
    snippet,
    halves[0],
    one,
    snippet.in ? { after: id } : { at: snippet.at, width: snippet.width },
  );
  const second = addHalf(notebook, snippet, halves[1], two, { after: first });
  notebook.deleteSnippets([id]);
  notebook.checkpoint();
  return [first, second];
}
