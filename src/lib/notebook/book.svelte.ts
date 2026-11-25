/**
 * A book from a stack (`docs/plans/snippets-and-stacks.md`, stage 6): the
 * words read in many images made text, a text snippet after each image; and
 * a PDF made of the images of a stack, a page each with the words read in it
 * laid unseen under it, kept among the files of the library (the core's
 * `ocr::book`). The reading of the images is `reading.svelte.ts`.
 */

import { isBackendError } from '$lib/api/backend';
import { ocrBook, ocrStop, onProgress, type Asked, type MadeBook } from '$lib/api/ocr';
import { files } from '$lib/files/store.svelte';
import { languages, newTextLanguage, t } from '$lib/i18n';
import { howFromSettings } from '$lib/ocr/how';
import { reader } from '$lib/ocr/reader.svelte';
import { library } from '$lib/state/library.svelte';
import { router } from '$lib/state/router.svelte';
import { notify, notifyError, notifyOk, toasts } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';
import type { Notebook } from './model/notebook.svelte';
import type { SnippetRecord } from './model/types';
import { stackName } from './page.svelte';
import { imageReading, imagesOf, snippetsIn, type ReadingNow } from './reading.svelte';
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

/**
 * The reference a PDF of these images is given to: one source that every
 * image has, which is a reference of the library. None where they have no
 * source in common, or none of those is a reference.
 */
export function referenceOf(notebook: Notebook, images: readonly SnippetRecord[]): string | null {
  let common: string[] | null = null;
  for (const image of images) {
    const own = image.sources.filter((s): s is string => s !== null);
    common = common === null ? own : common.filter((s) => own.includes(s));
    if (!common.length) return null;
  }
  for (const id of common ?? []) {
    const reference = notebook.sources.get(id)?.reference;
    if (reference) return reference;
  }
  return null;
}

/** What the message says once a PDF is made, under its count of pages. */
function madeDetail(made: MadeBook): string | undefined {
  const told = [
    made.withWords ? '' : t('notebook-pdf-without-words'),
    made.failed ? t('notebook-pdf-failed-pages', { count: made.failed }) : '',
    made.leftOut ? t('notebook-pdf-left-out', { count: made.leftOut }) : '',
  ].filter(Boolean);
  return told.length ? told.join(' ') : undefined;
}

/**
 * *Make a PDF*, on a stack: its images at every depth in their order, a
 * page each, with the words read in each laid unseen under it where
 * Tesseract is installed (and without them where it is not), kept in Files
 * named as the stack and given to the reference that is the source of
 * every image, where there is one. Said in the line at the foot of the
 * window while it goes on, with Stop; the message says how many pages
 * were made, with Show.
 */
class BookMaking {
  /** What is being made; none while nothing is. */
  now = $state<ReadingNow | null>(null);
  #ticket: string | null = null;
  #stopped = false;

  get busy(): boolean {
    return this.now !== null;
  }

  /** Stops the making: nothing is kept. */
  stop() {
    this.#stopped = true;
    const ticket = this.#ticket;
    if (ticket)
      ocrStop(ticket).catch((error) => console.error('the PDF could not be stopped', error));
  }

  /** Makes a PDF of the images of a stack; gives what came of it, none where nothing was made. */
  async make(notebook: Notebook, stack: string): Promise<MadeBook | null> {
    const record = notebook.stacks.get(stack);
    if (!record || this.busy || imageReading.busy) return null;
    const images = imageSnippetsIn(notebook, [stack]);
    if (!images.length) return null;
    const tools = await reader.load();
    let chosen: string[] = [];
    if (tools?.tesseract) {
      chosen = reader.first(newTextLanguage(), languages.current);
      if (!chosen.length) {
        notifyError(t('ocr-no-languages'));
        return null;
      }
    }
    const asked: Asked = { languages: chosen, text: 'keep', shape: false, ...howFromSettings() };
    const name = stackName(record);
    const ticket = newId();
    this.#ticket = ticket;
    this.#stopped = false;
    this.now = { name, done: 0, count: images.length };
    const stopListening = await onProgress(ticket, (told) => {
      if (this.now) this.now = { ...this.now, done: Math.min(told.done, told.total - 1) };
    });
    try {
      const made = await ocrBook(
        images.map((i) => i.image!.hash),
        name,
        referenceOf(notebook, images),
        asked,
        ticket,
      );
      files.put(made.file);
      if (made.file.references.length) void library.reload();
      toasts.show({
        kind: 'ok',
        message: t('notebook-pdf-made', { count: made.pages }),
        detail: madeDetail(made),
        action: {
          label: t('common-show'),
          run: () => router.go({ view: 'files', file: made.file.hash }),
        },
      });
      return made;
    } catch (error) {
      if (!(isBackendError(error) && error.kind === 'stopped') && !this.#stopped)
        notifyError(t('notebook-pdf-failed', { name }), error);
      return null;
    } finally {
      stopListening();
      this.now = null;
      this.#ticket = null;
    }
  }
}

export const bookMaking = new BookMaking();
