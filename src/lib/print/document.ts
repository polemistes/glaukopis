/**
 * The document of a side printed, and written as a PDF:
 * its pages made as those that are shown are, with the same said
 * of them, so that what is printed is what was seen. They are made out of
 * sight by a child of their own and let go of when they are done with.
 */

import {
  documentExport,
  documentExportStop,
  type Choices,
  type DocumentRequest,
  type Exported,
  type Target,
} from '$lib/api/documents';
import {
  pagesBookletDrawn,
  pagesDrawn,
  pagesMake,
  pagesPdf,
  pagesStop,
  type Booklet,
  type BookletTold,
  type Made,
  type PageDrawn,
  type PageOf,
  type PagesMade,
} from '$lib/api/pages';
import { t } from '$lib/i18n';
import { carryFonts, fontsTold } from '$lib/document/carrying-fonts';
import { documentRequest, documents } from '$lib/document/documents.svelte';
import { nameSaid } from '$lib/editor/base/kinds';
import { pagesRequest, remarksOf } from '$lib/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { newId } from '$lib/util/id';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { sidesOf, type Printing } from './booklet';
import { shortOfMade } from './for-print.svelte';
import { printPages, type PrintablePage } from '$lib/files/print-pages';
import { shortUi } from './short.svelte';

/** So many pages are asked of the core at a time for printing. */
export const PRINT_BATCH = 24;

/** What was printed: how many pages, and the size of the first in points. */
export interface Printed {
  count: number;
  width: number;
  height: number;
}

/** What is asked of a printing, beside what is printed. */
interface PrintingAsked {
  /** To a PDF there with no dialog, for the e2e scripts. */
  toFile?: string;
  /** Waited for once every page is fetched, before the dialog opens. */
  fetched?: () => Promise<void>;
}

/**
 * Pages drawn by the core, printed through the system's dialog: fetched
 * `PRINT_BATCH` at a time by their numbers, with a notice that counts them,
 * and handed to the page, which takes over their pictures, on the paper given
 * or that of the first. `fetched` is waited for once every page is fetched
 * and before the dialog opens, which may stay open as long as the writer
 * likes: what kept the pages may let go of them then. Fails with what failed;
 * the notice and the pictures are let go of in every case.
 */
async function printDrawn(
  numbers: readonly number[],
  draw: (numbers: number[]) => Promise<PageDrawn[]>,
  sizeOf: (number: number) => { width: number; height: number },
  name: string,
  { toFile, fetched, paper }: PrintingAsked & { paper?: [number, number] },
): Promise<void> {
  const count = numbers.length;
  const notice = toasts.show({ kind: 'info', message: t('export-print-preparing', { count }) }, 0);
  const urls: string[] = [];
  try {
    const printable: PrintablePage[] = [];
    for (let from = 0; from < count; from += PRINT_BATCH) {
      const asked = numbers.slice(from, from + PRINT_BATCH);
      const came = await draw(asked);
      if (came.length < asked.length)
        throw new Error(`${came.length} pages of ${asked.length} came`);
      for (const { number, svg } of came) {
        const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        urls.push(url);
        printable.push({ url, ...sizeOf(number) });
      }
    }
    toasts.dismiss(notice);
    await fetched?.();
    // The pictures are the printing's from here: it lets go of them when it is over.
    urls.length = 0;
    await printPages(printable, name, { toFile, paper });
  } finally {
    toasts.dismiss(notice);
    for (const url of urls) URL.revokeObjectURL(url);
  }
}

/**
 * The pages that were made for `key`, printed through the system's dialog,
 * all on paper of the size of the first (`files/print-pages.ts`). With `toFile`, to a PDF there with no dialog,
 * for the e2e scripts. Fails with what failed.
 */
export async function printMadePages(
  key: string,
  pages: readonly PageOf[],
  name: string,
  asked: PrintingAsked = {},
): Promise<Printed> {
  const { width, height } = pages[0] ?? { width: 0, height: 0 };
  await printDrawn(
    pages.map((_, i) => i + 1),
    (numbers) => pagesDrawn(key, numbers),
    (number) => {
      const { width, height } = pages[number - 1];
      return { width, height };
    },
    name,
    asked,
  );
  return { count: pages.length, width, height };
}

/**
 * The sides of the sheets of a booklet of the pages made for `key`, printed
 * through the system's dialog on the sheet's paper lying across: every side
 * in turn, or the fronts alone, or the backs. What was printed: how many
 * sides, and the size of the sheet as it lies.
 */
export async function printBookletSides(
  key: string,
  booklet: Booklet,
  told: BookletTold,
  printing: Printing,
  name: string,
  asked: PrintingAsked = {},
): Promise<Printed> {
  const { width, height } = told;
  const sides = sidesOf(told.sheets, printing);
  await printDrawn(
    sides,
    (numbers) => pagesBookletDrawn(key, booklet, numbers),
    () => ({ width, height }),
    name,
    { ...asked, paper: [width, height] },
  );
  return { count: sides.length, width, height };
}

/** The key that the pages of a document are made under to be printed. */
export const printKey = (projectId: string) => `${projectId}-print`;

/**
 * Kinds with what each is called as the window says it. One that a document type brings is named by a word of the program
 * (`@editor-verse`), which the core cannot say; and in Word and Writer the style of a paragraph has the name of its kind.
 */
const kindsSaid = <K extends { name: string }>(kinds: readonly K[]): K[] =>
  kinds.map((kind) => ({ ...kind, name: nameSaid(kind.name) ?? kind.name }));

/** The same of what elements have of kinds, by their ids. */
const eachSaid = <T extends { kinds?: { name: string }[] }>(of: Record<string, T>) =>
  Object.fromEntries(
    Object.entries(of).map(([id, one]) => [
      id,
      one.kinds ? { ...one, kinds: kindsSaid(one.kinds) } : one,
    ]),
  ) as Record<string, T>;

/**
 * The request for the document of an element, once what it is made by (its
 * type and the styles) has been read: what every kind of file but a PDF is
 * made from.
 */
export async function requestOf(
  project: Project,
  projectId: string,
  at: string,
): Promise<DocumentRequest> {
  await documents.choiceRead(project, at);
  const request = await documentRequest(project, projectId, at);
  const { document, types, kindsWithin } = request;
  return {
    ...request,
    document: { ...document, ...(document.kinds ? { kinds: kindsSaid(document.kinds) } : {}) },
    ...(types ? { types: eachSaid(types) } : {}),
    ...(kindsWithin ? { kindsWithin: eachSaid(kindsWithin) } : {}),
  };
}

/** Whether a document is being made to be printed: never two at once, since they are made under the same key. */
let printing = false;

/** Claims the printing of documents, where nothing else is printed; whether it could be. */
export function claimPrinting(): boolean {
  if (printing) return false;
  printing = true;
  return true;
}

/** Lets go of the printing of documents, which was claimed. */
export function releasePrinting() {
  printing = false;
}

/**
 * Prints the document of an element: its pages made out of sight, printed through the system's dialog, and
 * let go of in every case, as soon as they are fetched or at the latest
 * when the printing is over or has failed, so that the core does not go on
 * keeping the pages of a whole book. A notice says at once that the
 * pages are being made; where they cannot be, a notice says so and nothing is
 * printed. Where boxes of them do not show all that is in them, that is said
 * first, each leading to its box in the pages of `side`, and the writer
 * prints all the same or does not. Nothing while another is being made. With
 * `toFile`, to a PDF there with no dialog of the system's, for the e2e
 * scripts. What was printed: how many pages, and the size of the first.
 */
export async function printDocument(
  project: Project,
  projectId: string,
  at: string,
  { toFile, side }: { toFile?: string; side?: string } = {},
): Promise<Printed | null> {
  if (!claimPrinting()) return null;
  const key = printKey(projectId);
  const notice = toasts.show({ kind: 'info', message: t('project-print-setting') }, 0);
  let kept = false;
  const letGo = async () => {
    if (!kept) return;
    kept = false;
    await pagesStop(key).catch(() => {});
  };
  try {
    const request = await pagesRequest(key, project, at);
    kept = true;
    const { pages, fonts, trouble, called = {} } = await pagesMake(request);
    await carryFonts(project, fonts);
    toasts.dismiss(notice);
    if (!pages.length) return null;
    const short = await shortOfMade(key, trouble);
    if (short.length && !(await shortUi.ask({ project, pages, called, short, side }))) return null;
    return await printMadePages(key, pages, project.node(at)?.title || t('export-file-name'), {
      toFile,
      fetched: letGo,
    });
  } catch (e) {
    notifyError(t('export-print-failed'), e);
    return null;
  } finally {
    toasts.dismiss(notice);
    // Let go of whatever is not yet, before another printing may begin: it is made under the same key.
    await letGo();
    releasePrinting();
  }
}

/** What making a file is asked with, beside its kind and its place. */
export interface ExportAsked {
  /** For LaTeX: the citations stay commands of BibLaTeX. */
  biblatex?: boolean;
  /** For Word and Writer: what of the pages goes into the file. */
  choices?: Choices;
  /** For Word and Writer: something of that is known by the pages alone, which are then made. */
  byPages?: boolean;
  /** The making ends when this is aborted: it then fails, and nothing is written. */
  signal?: AbortSignal;
  /** For a PDF: what it is made for; a screen where nothing is said. */
  made?: Made;
  /**
   * For a PDF: the key of pages that were made of the document already, and
   * are kept by whoever made them (`PagesForPrint`): they are brought up to
   * date and written, and not let go of here.
   */
  key?: string;
}

/**
 * Writes the document of an element as a PDF: its pages, as they are shown,
 * made for what is asked. What there is to know of them comes with it.
 */
async function exportPages(
  project: Project,
  at: string,
  path: string,
  { signal, made, key: kept }: ExportAsked,
): Promise<Exported> {
  // Two may be written at the same time, each from pages of its own.
  const key = kept ?? `${newId()}-export`;
  return withPages(
    project,
    at,
    { key, kept: !!kept, signal },
    async ({ pages, trouble, fonts }) => {
      await pagesPdf(key, path, made);
      await carryFonts(project, fonts);
      // The boxes that do not show all that is in them were said before the file was asked for (`PdfFor.svelte`).
      const remarks = remarksOf(
        pages,
        trouble.filter((one) => one.kind !== 'over'),
        fontsTold(project, fonts ?? []),
      );
      return { path, also: [], warnings: remarks.map((remark) => remark.words), missing: [] };
    },
  );
}

/** Makes the pages of an element under a key, for something that is done with them, and lets go of them after it. */
async function withPages<T>(
  project: Project,
  at: string,
  { key, kept = false, signal }: { key: string; kept?: boolean; signal?: AbortSignal },
  work: (made: PagesMade) => Promise<T>,
): Promise<T> {
  const request = await pagesRequest(key, project, at);
  const stop = () => pagesStop(key).catch(() => {});
  try {
    signal?.throwIfAborted();
    signal?.addEventListener('abort', stop, { once: true });
    const made = await pagesMake(request);
    signal?.throwIfAborted();
    return await work(made);
  } finally {
    signal?.removeEventListener('abort', stop);
    if (!kept) await stop();
  }
}

/** Makes the document of an element a file of a kind at a path. */
export async function exportDocument(
  project: Project,
  projectId: string,
  at: string,
  target: Target,
  path: string,
  asked: ExportAsked = {},
): Promise<Exported> {
  const { biblatex = false, choices, byPages = false, signal } = asked;
  if (target === 'pdf') return exportPages(project, at, path, asked);
  const ticket = newId();
  const stop = () => void documentExportStop(ticket).catch(() => {});
  const request = await requestOf(project, projectId, at);
  signal?.throwIfAborted();
  signal?.addEventListener('abort', stop, { once: true });
  const make = (pages?: string) =>
    documentExport(
      request,
      target,
      path,
      { biblatex, ...(choices ? { choices } : {}) },
      ticket,
      pages,
    );
  try {
    if (!byPages) return await make();
    const key = `${ticket}-export`;
    return await withPages(project, at, { key, signal }, () => make(key));
  } finally {
    signal?.removeEventListener('abort', stop);
  }
}
