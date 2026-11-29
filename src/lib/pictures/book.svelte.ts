/**
 * A book from a stack (`docs/plans/snippets-and-stacks.md`, stage 6), of any
 * element from stage 8 of `docs/plans/a-general-writing-program.md`: the
 * words read in many pictures made text, an element of words after each
 * picture; and a PDF made of what lies under an element, a page for each
 * picture with the words read in it laid unseen under it and a page or more
 * for each element of words,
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
import type { Project } from '$lib/project/model/project.svelte';
import { eachBlock, eachInline } from '$lib/notebook/model/pieces';
import { plainBlocks } from '$lib/notebook/out';
import { isUnlisted } from '$lib/project/elsewhere';
import { isGroup, nameOf, picturesIn, thingsIn, type Thing } from './elements';
import { imageReading, type ReadingNow } from './reading.svelte';
import { aboutOf } from '$lib/notebook/whence.svelte';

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

/** The text of an element as it goes into a page: its blocks as plain text (a file that is no picture is no block). */
function blocksOfThing(project: Project, id: string): Block[] {
  return plainBlocks(project.blocksOf(id)).blocks;
}

/**
 * What a PDF of the elements given is made of, in the order of the tree at
 * every depth (`thingsIn`): a picture its image; an element of words its name
 * and its text, where it has words. A text made of the words read in a
 * picture that is one of those (`about.readFrom`) is left out: its words are
 * already under that picture's page. A text read from a picture that is not
 * among them is kept, as is any other.
 */
export function bookItemsIn(project: Project, ids: readonly string[]): BookItem[] {
  return bookPartsIn(project, ids).map((part) => part.item);
}

/** What a PDF of the elements given is made of (`bookItemsIn`), each item with the element it is made of. */
function bookPartsIn(project: Project, ids: readonly string[]): { thing: Thing; item: BookItem }[] {
  const things = thingsIn(project, ids);
  const pictures = new Set(things.filter((t) => t.picture).map((t) => t.id));
  const parts: { thing: Thing; item: BookItem }[] = [];
  for (const thing of things) {
    if (thing.picture) {
      parts.push({ thing, item: { kind: 'image', hash: thing.picture.hash } });
      continue;
    }
    if (thing.about.readFrom && pictures.has(thing.about.readFrom)) continue;
    const blocks = blocksOfThing(project, thing.id);
    if (holdsWords(blocks)) parts.push({ thing, item: { kind: 'text', name: thing.name, blocks } });
  }
  return parts;
}

/** The words read in the picture of an element, trimmed; empty where none were read, or it has not been read. */
function wordsOf(project: Project, thing: Thing): string {
  return thing.picture ? (project.fileOf(thing.picture.hash)?.text?.trim() ?? '') : '';
}

/**
 * Puts after each picture given that has words read an element of its
 * words, a paragraph to each line as they were read, with the picture's
 * sources, named as the picture with *(text)*: after it among what stands
 * with it, and beside its card where it lies on a surface. One step of undo.
 * Gives the ids of the elements made, in the order of the pictures.
 */
export function textOfImages(project: Project, pictures: readonly Thing[]): string[] {
  const read = pictures.flatMap((picture) => {
    const words = wordsOf(project, picture);
    return words ? [{ picture, words }] : [];
  });
  if (!read.length) return [];
  project.checkpoint();
  const made = project.transact(() =>
    read.map(({ picture, words }) =>
      project.addWords(
        words,
        { after: picture.id },
        {
          name: t('notebook-text-of-image', { name: picture.name || picture.picture!.name }),
          made: new Date().toISOString(),
          sources: picture.sources,
          first: words,
          about: aboutOf('read', { readFrom: picture.id }),
        },
      ),
    ),
  );
  project.checkpoint();
  return made;
}

/**
 * *Make text of it*, on elements chosen: the pictures among them and under
 * them not yet read are read first, one after another as *Read the text*
 * reads them; then an element of words is made after each picture that has
 * words read (`textOfImages`). Nothing is made where the reading was stopped.
 * Gives the ids of the elements made.
 */
export async function makeTextOf(project: Project, ids: readonly string[]): Promise<string[]> {
  const unread = picturesIn(project, ids).flatMap((t) =>
    t.picture && project.fileOf(t.picture.hash)?.text === undefined
      ? [{ hash: t.picture.hash, name: t.picture.name, extension: t.picture.extension }]
      : [],
  );
  if (unread.length) {
    await imageReading.read(project, unread, { quiet: true });
    if (imageReading.stopped || project.closed) return [];
  }
  const made = textOfImages(project, picturesIn(project, ids));
  if (made.length)
    notifyOk(
      t(isUnlisted(project) ? 'notebook-made-text' : 'pictures-made-text', { count: made.length }),
    );
  else if (!unread.length) notify(t('notebook-made-text-none'));
  return made;
}

/**
 * The reference a PDF of these elements is given to: one source that every
 * one has, which is a reference of the library. None where they have no
 * source in common, or none of those is a reference.
 */
export function referenceOf(project: Project, things: readonly Thing[]): string | null {
  let common: string[] | null = null;
  for (const thing of things) {
    const own = thing.sources;
    common = common === null ? own : common.filter((s) => own.includes(s));
    if (!common.length) return null;
  }
  for (const id of common ?? []) {
    const reference = project.sources.get(id)?.reference;
    if (reference) return reference;
  }
  return null;
}

/** What the message says once a PDF is made, under its count of pages: of snippets in Snippets, of elements elsewhere. */
function madeDetail(made: MadeBook, inSnippets: boolean): string | undefined {
  const told = [
    made.withWords ? '' : t('notebook-pdf-without-words'),
    made.failed ? t('notebook-pdf-failed-pages', { count: made.failed }) : '',
    made.leftOut
      ? t(inSnippets ? 'notebook-pdf-left-out' : 'pictures-pdf-left-out', { count: made.leftOut })
      : '',
  ].filter(Boolean);
  return told.length ? told.join(' ') : undefined;
}

/**
 * *Make a PDF*, on an element with elements under it (a stack): what lies under it at every depth in the order of the tree, a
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

  /** Makes a PDF of what lies under an element; gives what came of it, none where nothing was made. */
  async make(project: Project, group: string): Promise<MadeBook | null> {
    if (!isGroup(project, group) || this.busy || imageReading.busy) return null;
    const parts = bookPartsIn(project, [group]);
    if (!parts.length) return null;
    const images = parts.filter((part) => part.item.kind === 'image').map((part) => part.thing);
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
    const name = nameOf(project, group);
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
        referenceOf(project, images.length ? images : parts.map((part) => part.thing)),
        asked,
        ticket,
      );
      files.put(made.file);
      if (made.file.references.length) void library.reload();
      toasts.show({
        kind: 'ok',
        message: t('notebook-pdf-made', { count: made.pages }),
        detail: madeDetail(made, isUnlisted(project)),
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
