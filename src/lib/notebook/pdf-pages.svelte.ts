/**
 * The pages of a PDF made a stack in Snippets (the core's `pdf/pages.rs`;
 * stage 3 of `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`).
 *
 * *Pages to Snippets…* is in the menu of a PDF wherever one stands
 * (`pagesItems`): it opens a dialog that asks which pages and at what
 * resolution the pages that must be drawn are drawn. *Make the stack* makes
 * the pictures in a process of the core, one page after another, said in the
 * line at the foot of the window with Stop, which the library's long work
 * uses (`dialogs.working`); a run that is stopped keeps nothing. When it is
 * done the stack is made (`stackOfPages`, one step of undo) and said in a
 * message with *Show*, which opens Snippets at the stack.
 */

import Layers from '@lucide/svelte/icons/layers';
import { isBackendError } from '$lib/api/backend';
import { type PdfPagesSettings, notebookPdfPages } from '$lib/api/notebook';
import { ocrStop, onProgress } from '$lib/api/ocr';
import { fileFacts } from '$lib/api/viewer';
import { files } from '$lib/files/store.svelte';
import type { Outward } from '$lib/files/outward';
import { t } from '$lib/i18n';
import { dialogs } from '$lib/library/references.svelte';
import { router } from '$lib/state/router.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';
import type { SnippetTree } from './tree/snippets.svelte';
import { theSnippets } from './tree/open.svelte';
import { boxInView } from './page.svelte';
import { right } from './right.svelte';
import { pageView } from './page-view.svelte';
import { stackOfPages } from './pdf-pages';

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

/** Whether these files are one PDF, whose pages can be made a stack. */
export function canMakePages(chosen: readonly Outward[]): boolean {
  return chosen.length === 1 && (chosen[0].extension ?? '').toLowerCase() === 'pdf';
}

/** *Pages to Snippets…* for a PDF, in a menu; nothing for anything else. */
export function pagesItems(chosen: readonly Outward[]): MenuItem[] {
  if (!canMakePages(chosen)) return [];
  const hash = chosen[0].hash;
  return [
    { label: t('notebook-pages-to-snippets'), icon: Layers, action: () => void pdfPages.ask(hash) },
  ];
}

/**
 * The box a stack of pages is made in: the box in view where Snippets is
 * open and shows one, else the box that receives what is made outside the
 * page.
 */
export function boxForPages(notebook: SnippetTree): string {
  if (router.route.view === 'notebook') {
    const inView = boxInView(pageView.box, notebook.boxes);
    if (inView !== null) return inView;
  }
  return notebook.receiving;
}

/** Opens Snippets with a stack of its own shown at the right. */
export function showStack(_notebook: SnippetTree, stack: string) {
  right.ask({ kind: 'stack', id: stack });
  if (router.route.view !== 'notebook') router.go({ view: 'notebook' });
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
   * Makes the pictures of the pages as they are chosen, and the stack of
   * them in Snippets. The message says how many pages are in it, with *Show*;
   * where pages could not be drawn, that is said under it.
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
      const notebook = await theSnippets.open();
      const pdf = files.get(hash);
      if (notebook.closed || !pdf) return;
      const stack = stackOfPages(notebook, made, pdf, boxForPages(notebook));
      if (!stack) {
        notifyError(t('notebook-pages-failed', { name }));
        return;
      }
      toasts.show({
        kind: 'ok',
        message: t('notebook-pages-made', { count: stack.count }),
        detail: stack.leftOut ? t('notebook-pages-left-out', { count: stack.leftOut }) : undefined,
        action: { label: t('common-show'), run: () => showStack(notebook, stack.stack) },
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
