/**
 * The pages of a PDF made pictures, in a document of the Inbox (the core's
 * `pdf/pages.rs`; stage 3 of
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, and stage 4
 * of `docs/plans/the-inbox-and-surfaces.md`).
 *
 * *Pages to the Inbox…* is in the menu of a PDF wherever one stands
 * (`pagesItems`): it opens a dialog that asks which pages and at what
 * resolution the pages that must be drawn are drawn. *Make the document*
 * makes the pictures in a process of the core, one page after another, said
 * in the line at the foot of the window with Stop, which the library's long
 * work uses (`dialogs.working`); a run that is stopped keeps nothing. When
 * it is done one document is made of them, named as the PDF, with an
 * element for each page (`stackOfPages`, through `into-documents.ts`), in
 * the folder that receives, and said in a message with *Show*, which opens
 * the document.
 */

import Layers from '@lucide/svelte/icons/layers';
import { isBackendError } from '$lib/api/backend';
import { type PdfPagesSettings, notebookPdfPages } from '$lib/api/notebook';
import { ocrStop, onProgress } from '$lib/api/ocr';
import { fileFacts } from '$lib/api/viewer';
import { files } from '$lib/files/store.svelte';
import type { Outward } from '$lib/files/tools/outward';
import { t } from '$lib/i18n';
import { dialogs } from '$lib/references/references.svelte';
import { router } from '$lib/state/router.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';
import { documentsOf } from './into-documents';
import { stackOfPages, type StackMade } from './pdf-pages';

/** The resolutions offered for the pages that are drawn, in dots to the inch. */
export const RESOLUTIONS = [150, 200, 300, 400] as const;
export type Resolution = (typeof RESOLUTIONS)[number];

/** What is chosen in the dialog. */
export interface Choices {
  /** Every page, and not those from `from` to `to`. */
  all: boolean;
  from: number;
  to: number;
  dpi: Resolution;
}

/** What is chosen when the dialog opens: 300 is what a page is read at. */
export const FIRST_CHOICES: Choices = { all: true, from: 1, to: 1, dpi: 300 };

/** A number written, as a page of a file of `count` pages. */
function pageOf(n: number, count: number): number {
  return Math.min(count, Math.max(1, Math.round(Number.isFinite(n) ? n : 1)));
}

/** What the core is asked for: the pages from the first to the last, whichever way round they were written. */
export function settingsOf(choices: Choices, count: number): PdfPagesSettings {
  if (choices.all) return { dpi: choices.dpi, first: 1, last: count };
  const [a, b] = [pageOf(choices.from, count), pageOf(choices.to, count)];
  return { dpi: choices.dpi, first: Math.min(a, b), last: Math.max(a, b) };
}

/** Whether these files are one PDF, whose pages can be made pictures. */
export function canMakePages(chosen: readonly Outward[]): boolean {
  return chosen.length === 1 && (chosen[0].extension ?? '').toLowerCase() === 'pdf';
}

/** *Pages to the Inbox…* for a PDF, in a menu; nothing for anything else. */
export function pagesItems(chosen: readonly Outward[]): MenuItem[] {
  if (!canMakePages(chosen)) return [];
  const hash = chosen[0].hash;
  return [
    { label: t('notebook-pages-to-inbox'), icon: Layers, action: () => void pdfPages.ask(hash) },
  ];
}

class PdfPages {
  /** The PDF the dialog is open for, and how many pages it has: not known at first. */
  asking = $state<{ hash: string; name: string; pages: number | null } | null>(null);
  choices = $state<Choices>({ ...FIRST_CHOICES });

  /**
   * Opens the dialog for the PDF of the library with this hash, once the
   * files are known, and asks how many pages it has.
   */
  async ask(hash: string) {
    if (dialogs.working) return;
    await files.load();
    const file = files.get(hash);
    if (!file || file.kind !== 'pdf' || !file.exists || dialogs.working) return;
    this.choices = { ...FIRST_CHOICES };
    this.asking = { hash, name: file.name, pages: null };
    try {
      const facts = await fileFacts(hash);
      if (this.asking?.hash !== hash) return;
      if (facts.locked || facts.pages < 1) {
        this.asking = null;
        notifyError(
          t('notebook-pages-failed', { name: file.name }),
          facts.locked ? t('viewer-locked') : undefined,
        );
        return;
      }
      this.asking = { ...this.asking, pages: facts.pages };
      this.choices = { ...this.choices, to: facts.pages };
    } catch (error) {
      if (this.asking?.hash !== hash) return;
      this.asking = null;
      notifyError(t('notebook-pages-failed', { name: file.name }), error);
    }
  }

  close() {
    this.asking = null;
  }

  /**
   * Makes the pictures of the pages as they are chosen, and one document of
   * them in the folder that receives. The message says how many pages are
   * in it, with *Show*, which opens the document; where pages could not be
   * drawn, that is said under it.
   */
  async make() {
    const asked = this.asking;
    if (!asked || asked.pages === null || dialogs.working) return;
    const settings = settingsOf(this.choices, asked.pages);
    this.close();
    const { hash, name } = asked;
    const ticket = newId();
    dialogs.working = t('notebook-pages-working', { name });
    dialogs.stop = () =>
      void ocrStop(ticket).catch((error) => console.error('could not be stopped', error));
    const stopListening = await onProgress(ticket, (told) => {
      dialogs.working = t('notebook-pages-progress', {
        name,
        done: Math.min(told.done + 1, told.total),
        count: told.total,
      });
    });
    try {
      const made = await notebookPdfPages(hash, settings, ticket);
      const pdf = files.get(hash);
      if (!pdf) return;
      // The pages are laid as they always were, in a tree kept nowhere, and what they make is one document.
      let stack: StackMade | null = null;
      const [document] = await documentsOf((tree) => {
        stack = stackOfPages(tree, made, pdf, tree.receiving);
        return stack ? [stack.stack] : [];
      });
      const pages = stack as StackMade | null;
      if (!pages || !document) {
        notifyError(t('notebook-pages-failed', { name }));
        return;
      }
      toasts.show({
        kind: 'ok',
        message: t('notebook-pages-made', { count: pages.count }),
        detail: pages.leftOut ? t('notebook-pages-left-out', { count: pages.leftOut }) : undefined,
        action: {
          label: t('common-show'),
          run: () => router.go({ view: 'project', project: document, mode: 'text' }),
        },
      });
    } catch (error) {
      if (!(isBackendError(error) && error.kind === 'stopped'))
        notifyError(t('notebook-pages-failed', { name }), error);
    } finally {
      stopListening();
      dialogs.working = null;
      dialogs.stop = null;
    }
  }
}

export const pdfPages = new PdfPages();
