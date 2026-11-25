/**
 * A book from a stack (`docs/plans/snippets-and-stacks.md`, stage 6): the
 * words read in many images made text, a text snippet after each image.
 * The reading itself is `reading.svelte.ts`.
 */

import { t } from '$lib/i18n';
import { notify, notifyOk } from '$lib/ui/toast.svelte';
import type { Notebook } from './model/notebook.svelte';
import type { SnippetRecord } from './model/types';
import { imageReading, imagesOf, snippetsIn } from './reading.svelte';
import { aboutOf } from './whence.svelte';

/** The image snippets among the snippets and stacks given, at every depth, in the order they are read, each once. */
export function imageSnippetsIn(notebook: Notebook, ids: readonly string[]): SnippetRecord[] {
  return snippetsIn(notebook, ids).filter((s) => s.kind === 'image' && s.image);
}

/** The words read in the image of an image snippet, trimmed; empty where none were read, or it has not been read. */
function wordsOf(notebook: Notebook, snippet: SnippetRecord): string {
  return snippet.image ? (notebook.files.get(snippet.image.hash)?.text?.trim() ?? '') : '';
}

/**
 * Puts after each image snippet given that has words read a text snippet of
 * its words, a paragraph to each line as they were read, with the image's
 * sources, named as the image with *(text)*: after it in its stack, or
 * beside its card where it lies loose. One step of undo. Gives the ids of
 * the text snippets made, in the order of the images.
 */
export function textOfImages(notebook: Notebook, images: readonly SnippetRecord[]): string[] {
  const read = images.flatMap((image) => {
    const words = wordsOf(notebook, image);
    return words ? [{ image, words }] : [];
  });
  if (!read.length) return [];
  notebook.checkpoint();
  const made = notebook.transact(() =>
    read.map(({ image, words }) => {
      const id = notebook.addTextSnippet({
        name: t('notebook-text-of-image', { name: image.name }),
        after: image.id,
        sources: image.sources.filter((s): s is string => s !== null),
        first: words,
        about: aboutOf('read'),
      });
      notebook.addText(id, words);
      return id;
    }),
  );
  notebook.checkpoint();
  return made;
}

/**
 * *Make text of it*, on a stack or on snippets selected: the images not yet
 * read are read first, one after another as *Read the text* reads them;
 * then a text snippet is made after each image that has words read
 * (`textOfImages`). Nothing is made where the reading was stopped. Gives
 * the ids of the text snippets made.
 */
export async function makeTextOf(notebook: Notebook, ids: readonly string[]): Promise<string[]> {
  const unread = imagesOf(
    imageSnippetsIn(notebook, ids).filter(
      (s) => s.image && notebook.files.get(s.image.hash)?.text === undefined,
    ),
  );
  if (unread.length) {
    await imageReading.read(notebook, unread, { quiet: true });
    if (imageReading.stopped || notebook.closed) return [];
  }
  const made = textOfImages(notebook, imageSnippetsIn(notebook, ids));
  if (made.length) notifyOk(t('notebook-made-text', { count: made.length }));
  else if (!unread.length) notify(t('notebook-made-text-none'));
  return made;
}
