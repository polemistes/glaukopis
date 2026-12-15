/**
 * The document of a side printed, and written as a PDF (records 0075, 0091
 * and 0201): its pages made as those that are shown are, with the same said
 * of them, so that what is printed is what was seen. They are made out of
 * sight by a child of their own and let go of when they are done with.
 */

import {
  documentExport,
  documentExportStop,
  type DocumentRequest,
  type Exported,
  type Target,
} from '$lib/api/documents';
import { pagesDrawn, pagesMake, pagesPdf, pagesStop, type Made, type PageOf } from '$lib/api/pages';
import { t } from '$lib/i18n';
import { carryFonts } from '$lib/document/carrying-fonts';
import { documentRequest, documents } from '$lib/document/documents.svelte';
import { remarksOf } from '$lib/pages/remarks';
import { pagesRequest } from '$lib/pages/request';
import type { Project } from '$lib/project/model/project.svelte';
import { newId } from '$lib/util/id';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { printPages, type PrintablePage } from './pages';

/** So many pages are asked of the core at a time for printing. */
export const PRINT_BATCH = 24;

/** What was printed: how many pages, and the size of the first in points. */
export interface Printed {
  count: number;
  width: number;
  height: number;
}

/**
 * The pages that were made for `key`, printed through the
 * system's dialog: fetched `PRINT_BATCH` at a time, with a notice that counts
 * them, and handed to the page, which takes over their pictures. `fetched` is
 * waited for once every page is fetched and before the dialog opens, which
 * may stay open as long as the writer likes: what kept the pages may
 * let go of them then. With `toFile`, to a PDF there with no dialog, for the
 * e2e scripts. Fails with what failed; the notice and the pictures are let
 * go of in every case.
 */
export async function printMadePages(
  key: string,
  pages: readonly PageOf[],
  name: string,
  { toFile, fetched }: { toFile?: string; fetched?: () => Promise<void> } = {},
): Promise<Printed> {
  const count = pages.length;
  const notice = toasts.show({ kind: 'info', message: t('export-print-preparing', { count }) }, 0);
  const urls: string[] = [];
  try {
    const printable: PrintablePage[] = [];
    for (let from = 1; from <= count; from += PRINT_BATCH) {
      const length = Math.min(PRINT_BATCH, count - from + 1);
      const came = await pagesDrawn(
        key,
        Array.from({ length }, (_, i) => from + i),
      );
      if (came.length < length) throw new Error(`${came.length} pages of ${length} came`);
      for (const { number, svg } of came) {
        const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        urls.push(url);
        const { width, height } = pages[number - 1];
        printable.push({ url, width, height });
      }
    }
    toasts.dismiss(notice);
    await fetched?.();
    // The pictures are the printing's from here: it lets go of them when it is over.
    urls.length = 0;
    await printPages(printable, name, { toFile });
    return { count, width: pages[0]?.width ?? 0, height: pages[0]?.height ?? 0 };
  } finally {
    toasts.dismiss(notice);
    for (const url of urls) URL.revokeObjectURL(url);
  }
}

/** The key that the pages of a document are made under to be printed. */
export const printKey = (projectId: string) => `${projectId}-print`;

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
  return documentRequest(project, projectId, at);
}

/** Whether a document is being made to be printed: never two at once. */
let printing = false;

/**
 * Prints the document of an element: its pages made out of sight, printed through the system's dialog, and
 * let go of in every case, as soon as they are fetched or at the latest
 * when the printing is over or has failed, so that the core does not go on
 * keeping the pages of a whole book (record 0087). A notice says at once that the
 * pages are being made; where they cannot be, a notice says so and nothing is
 * printed. Nothing while another is being made. With `toFile`, to a PDF there
 * with no dialog, for the e2e scripts. What was printed: how many pages, and
 * the size of the first.
 */
export async function printDocument(
  project: Project,
  projectId: string,
  at: string,
  toFile?: string,
): Promise<Printed | null> {
  if (printing) return null;
  printing = true;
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
    const { pages, fonts } = await pagesMake(request);
    await carryFonts(project, fonts);
    toasts.dismiss(notice);
    if (!pages.length) return null;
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
    printing = false;
  }
}

/** What making a file is asked with, beside its kind and its place. */
export interface ExportAsked {
  /** For LaTeX: the citations stay commands of BibLaTeX. */
  biblatex?: boolean;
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
  const request = await pagesRequest(key, project, at);
  const stop = () => pagesStop(key).catch(() => {});
  try {
    signal?.throwIfAborted();
    signal?.addEventListener('abort', stop, { once: true });
    const { pages, trouble, fonts } = await pagesMake(request);
    signal?.throwIfAborted();
    await pagesPdf(key, path, made);
    await carryFonts(project, fonts);
    const remarks = remarksOf(pages, trouble);
    return { path, also: [], warnings: remarks.map((remark) => remark.words), missing: [] };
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
  const { biblatex = false, signal } = asked;
  if (target === 'pdf') return exportPages(project, at, path, asked);
  const ticket = newId();
  const stop = () => void documentExportStop(ticket).catch(() => {});
  const request = await requestOf(project, projectId, at);
  signal?.throwIfAborted();
  signal?.addEventListener('abort', stop, { once: true });
  try {
    return await documentExport(request, target, path, { biblatex }, ticket);
  } finally {
    signal?.removeEventListener('abort', stop);
  }
}
