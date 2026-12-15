/**
 * The pages of a document as they are made to be exported for a printing
 * press or as a booklet, made while the dialog of the export is open, as soon
 * as either is chosen: what they lack for a press, and what a booklet comes
 * to, is said there before the file is written, and the file is then written
 * of them (`exportDocument` with their key). And those of a document printed
 * as a booklet, made as its dialog opens. They are let go of when the dialog
 * closes.
 */

import { pagesLacks, pagesMake, pagesStop, type Lack, type PageOf } from '$lib/api/pages';
import { carryFonts } from '$lib/document/carrying-fonts';
import { pagesRequest } from '$lib/pages/request';
import type { Project } from '$lib/project/model/project.svelte';
import { newId } from '$lib/util/id';

export class PagesForPrint {
  /** The pages, once they are made. */
  pages = $state.raw<PageOf[] | null>(null);
  /** What they lack for a press, once that is known. */
  lacks = $state.raw<Lack[] | null>(null);
  looking = $state(false);
  /** They could not be made. */
  failed = $state(false);
  /** Whether the core keeps pages under the key. */
  #kept = false;
  #gone = false;
  /** Whether what they lack for a press is asked for, once it has been. */
  #lacksAsked = false;

  /**
   * The pages of the document of `at`, made under `key`: beside those that are
   * shown, unless another is said, as that of printing.
   */
  constructor(
    readonly project: Project,
    readonly at: string,
    readonly key = `${newId()}-export`,
  ) {}

  /**
   * Makes the pages, and finds what they lack for a press unless `lacks` is
   * false; once, unless `again`.
   */
  async look({ again = false, lacks = true }: { again?: boolean; lacks?: boolean } = {}) {
    if (lacks) this.#lacksAsked = true;
    if (this.looking || this.#gone) return;
    if (this.pages && !again && (this.lacks || !this.#lacksAsked)) return;
    this.looking = true;
    this.failed = false;
    try {
      if (!this.pages || again) {
        const request = await pagesRequest(this.key, this.project, this.at);
        if (this.#gone) return;
        this.#kept = true;
        const made = await pagesMake(request);
        await carryFonts(this.project, made.fonts);
        if (this.#gone) return;
        this.lacks = null;
        this.pages = made.pages;
      }
      // Asked for again while the pages were made, by what is made for a press.
      if (this.#lacksAsked) {
        const lacks = await pagesLacks(this.key);
        if (this.#gone) return;
        this.lacks = lacks;
      }
    } catch (error) {
      console.warn('the pages of a document could not be made to be printed', error);
      this.failed = true;
    } finally {
      this.looking = false;
      if (this.#gone) void this.letGo();
      else if (!this.failed && this.#lacksAsked && !this.lacks) void this.look();
    }
  }

  /** Lets go of the pages: the dialog is closed, or they are printed. */
  async letGo(): Promise<void> {
    this.#gone = true;
    if (!this.#kept) return;
    this.#kept = false;
    await pagesStop(this.key).catch(() => {});
  }
}
