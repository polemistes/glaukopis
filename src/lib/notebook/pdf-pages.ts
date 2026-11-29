/**
 * The pages of a PDF made a stack of image snippets (the plan
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, stage 3): what
 * the core made of each page (`notebookPdfPages`) laid in a stack named as
 * the file, one snippet to a page in the order of the pages, each named by
 * its page and given the PDF as its source with the page as its place. The
 * words a page had already are kept with its picture, as the words read in
 * it. All in one step of undo. Making the pictures and saying how it went
 * is `pdf-pages.svelte.ts`.
 */

import type { FileView } from '$lib/api/files';
import type { PdfPage, PdfPages } from '$lib/api/notebook';
import { t } from '$lib/i18n';
import { aboutOfFile } from './collecting';
import { referenceChosen, sourceOf } from './from-file';
import type { SnippetTree } from './tree/snippets.svelte';
import { figureOf, holdTaken } from './taking';
import { aboutOf } from './whence.svelte';

/** The name of the stack made of a PDF: the file's name without its ending. */
export function stackNameOf(fileName: string): string {
  return fileName.replace(/\.pdf$/i, '').trim() || fileName;
}

/**
 * What the snippet of a page is called: the number the page has in print
 * where the file says one (`iv`, `A-3`, `12`), else its count, as *Page 12*.
 */
export function pageName(page: Pick<PdfPage, 'number' | 'label'>): string {
  return page.label?.trim() || t('notebook-page-named', { number: page.number });
}

/** What came of the pages: the stack, and how many pages are in it and how many are not. */
export interface StackMade {
  stack: string;
  /** The snippets in it. */
  count: number;
  /** The pages that could not be made pictures, and so are in none. */
  leftOut: number;
}

/**
 * Lays the pages as image snippets in a new stack named as the PDF, in the
 * box given, one step of undo. Each snippet holds the picture the core made
 * of its page; its source is the PDF's reference where the file belongs to
 * one (to the one chosen where it belongs to several, else to the file
 * itself), with the page as its place. Nothing where no page has a picture
 * to show.
 */
export function stackOfPages(
  notebook: SnippetTree,
  made: PdfPages,
  pdf: Pick<FileView, 'hash' | 'name' | 'references'>,
  box: string,
): StackMade | null {
  const pages = made.pages.filter((page) => page.taken.shown);
  if (!pages.length) return null;
  const references = pdf.references.map((r) => r.id);
  const chosen = referenceChosen.get(pdf.hash);
  notebook.checkpoint();
  const { stack, count } = notebook.transact(() => {
    const stack = notebook.addStack({ name: stackNameOf(pdf.name), box });
    const ids = pages.map((page) => {
      const place = page.label?.trim() || String(page.number);
      const file = { name: pdf.name, references };
      const sourced =
        sourceOf(file, place, chosen) ?? sourceOf({ name: pdf.name, references: [] }, place);
      const source = sourced ? notebook.addSource(sourced) : null;
      holdTaken(notebook, page.taken, source, page.words ?? undefined);
      const shown = figureOf(page.taken.shown!);
      return notebook.addImageSnippet(
        {
          hash: shown.hash,
          extension: shown.extension,
          name: shown.name,
          ...(shown.alt ? { alt: shown.alt } : {}),
        },
        {
          name: pageName(page),
          box,
          seen: false,
          sources: source ? [source] : [],
          about: aboutOf('read', aboutOfFile(page.taken)),
        },
      );
    });
    notebook.layInStack(stack, ids);
    return { stack, count: ids.length };
  });
  notebook.checkpoint();
  return { stack, count, leftOut: made.leftOut.length + (made.pages.length - pages.length) };
}
