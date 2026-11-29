/**
 * A book from a stack (`docs/plans/snippets-and-stacks.md`, stage 6): the
 * words read in many images made text, a text snippet after each image; and
 * a PDF made of the snippets of a stack, a page for each image with the words
 * read in it laid unseen under it and a page or more for each text snippet,
 * kept among the files of the library (the core's `ocr::book`; the texts are
 * stage 6 of `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`).
 * The reading of the images is `reading.svelte.ts`.
 */

import { isBackendError } from '$lib/api/backend';
import {
  ocrBook,
  ocrStop,
  onProgress,
  type Asked,
  type BookItem,
  type MadeBook,
} from '$lib/api/ocr';
import { files } from '$lib/files/store.svelte';
import { languages, newTextLanguage, t } from '$lib/i18n';
import { howFromSettings } from '$lib/ocr/how';
import { reader } from '$lib/ocr/reader.svelte';
import { library } from '$lib/state/library.svelte';
import { router } from '$lib/state/router.svelte';
import { notify, notifyError, notifyOk, toasts } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';
import type { Block } from '$lib/project/model/text';
import type { SnippetTree } from './tree/snippets.svelte';
import { eachBlock, eachInline } from './model/pieces';
import type { SnippetRecord } from './model/types';
import { blocksOfSnippet, plainBlocks } from './out';
import { stackName } from './page.svelte';
import { imageReading, imagesOf, snippetsIn, type ReadingNow } from './reading.svelte';
import { aboutOf } from './whence.svelte';

/** The image snippets among the snippets and stacks given, at every depth, in the order they are read, each once. */
export function imageSnippetsIn(notebook: SnippetTree, ids: readonly string[]): SnippetRecord[] {
  return snippetsIn(notebook, ids).filter((s) => s.kind === 'image' && s.image);
}

/** Whether blocks hold anything to set into a page: words, a formula, a picture, a table; as the core sees it (`Text::has_words`). */
function holdsWords(blocks: Block[]): boolean {
  let found = false;
  eachBlock(blocks, (b) => {
    if (b.kind === 'figure' || b.kind === 'table' || b.kind === 'equation') found = true;
  });
  // What points out of a text (a citation, words that point) is not set.
  eachInline(blocks, (i) => {
    if ((i.kind === 'text' && i.text.trim()) || i.kind === 'math') found = true;
  });
  return found;
}

/**
 * What a PDF of the snippets and stacks given is made of, in the order of
 * their snippets at every depth (`snippetsIn`): an image snippet its image;
 * a text snippet its name and its text, where it has words. A text made of
 * the words read in an image that is one of those (`about.readFrom`) is
 * left out: its words are already under that image's page. A text read from
 * an image that is not among them is kept, as is any other.
 */
export function bookItemsIn(notebook: SnippetTree, ids: readonly string[]): BookItem[] {
  return bookPartsIn(notebook, ids).map((part) => part.item);
}

/** What a PDF of the snippets and stacks given is made of (`bookItemsIn`), each item with the snippet it is made of. */
function bookPartsIn(
  notebook: SnippetTree,
  ids: readonly string[],
): { snippet: SnippetRecord; item: BookItem }[] {
  const snippets = snippetsIn(notebook, ids);
  const images = new Set(snippets.filter((s) => s.kind === 'image' && s.image).map((s) => s.id));
  const parts: { snippet: SnippetRecord; item: BookItem }[] = [];
  for (const snippet of snippets) {
    if (snippet.kind === 'image') {
      if (snippet.image) parts.push({ snippet, item: { kind: 'image', hash: snippet.image.hash } });
      continue;
    }
    if (snippet.about.readFrom && images.has(snippet.about.readFrom)) continue;
    const blocks = plainBlocks(blocksOfSnippet(snippet)).blocks;
    if (holdsWords(blocks))
      parts.push({ snippet, item: { kind: 'text', name: snippet.name, blocks } });
  }
  return parts;
}

/** The words read in the image of an image snippet, trimmed; empty where none were read, or it has not been read. */
function wordsOf(notebook: SnippetTree, snippet: SnippetRecord): string {
  return snippet.image ? (notebook.files.get(snippet.image.hash)?.text?.trim() ?? '') : '';
}

/**
 * Puts after each image snippet given that has words read a text snippet of
 * its words, a paragraph to each line as they were read, with the image's
 * sources, named as the image with *(text)*: after it in its stack, or
 * beside its card where it lies loose. One step of undo. Gives the ids of
 * the text snippets made, in the order of the images.
 */
export function textOfImages(notebook: SnippetTree, images: readonly SnippetRecord[]): string[] {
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
        about: aboutOf('read', { readFrom: image.id }),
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
export async function makeTextOf(notebook: SnippetTree, ids: readonly string[]): Promise<string[]> {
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
 * The reference a PDF of these snippets is given to: one source that every
 * one has, which is a reference of the library. None where they have no
 * source in common, or none of those is a reference.
 */
export function referenceOf(
  notebook: SnippetTree,
  images: readonly SnippetRecord[],
): string | null {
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
 * *Make a PDF*, on a stack: its snippets at every depth in their order, a
 * page for each image, with the words read in it laid unseen under it where
 * Tesseract is installed (and without them where it is not), and a page or
 * more for each text snippet, set under its name; but no pages for a text
 * read from an image of the stack, whose words are under the image's page
 * (`bookItemsIn`). Kept in Files named as the stack and given to the
 * reference that is the source of every image (of every text, where there
 * is no image), where there is one. Said in the line at the foot of the
 * window while it goes on, with Stop, which counts the images read; the
 * message says how many pages were made, of both, with Show.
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

  /** Makes a PDF of the snippets of a stack; gives what came of it, none where nothing was made. */
  async make(notebook: SnippetTree, stack: string): Promise<MadeBook | null> {
    const record = notebook.stacks.get(stack);
    if (!record || this.busy || imageReading.busy) return null;
    const parts = bookPartsIn(notebook, [stack]);
    if (!parts.length) return null;
    const images = parts.filter((part) => part.item.kind === 'image').map((part) => part.snippet);
    // Tesseract reads the images only: a book of texts needs neither it nor a language.
    const tools = images.length ? await reader.load() : null;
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
    this.now = { name, done: 0, count: Math.max(images.length, 1) };
    const stopListening = await onProgress(ticket, (told) => {
      if (this.now) this.now = { ...this.now, done: Math.min(told.done, told.total - 1) };
    });
    try {
      const made = await ocrBook(
        parts.map((part) => part.item),
        name,
        referenceOf(notebook, images.length ? images : parts.map((part) => part.snippet)),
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
