/**
 * The pages of a document as they are made to be exported for a printing
 * press, made while the dialog of the export is open, as soon as a press is
 * chosen: what they lack for it is said there before the file is written,
 * and the file is then written of them (`exportDocument` with their key).
 * They are let go of when the dialog closes.
 */

import { pagesLacks, pagesMake, pagesStop, type Lack, type PageOf } from '$lib/api/pages';
import { carryFonts } from '$lib/document/carrying-fonts';
import { pagesRequest } from '$lib/pages/request';
import type { Project } from '$lib/project/model/project.svelte';
import { newId } from '$lib/util/id';

export class PagesForPrint {
  /** The key they are made under, beside those that are shown. */
  readonly key = `${newId()}-export`;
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

  constructor(
    readonly project: Project,
    readonly at: string,
  ) {}

  /** Makes the pages, and finds what they lack; once, unless `again`. */
  async look(again = false): Promise<void> {
    if (this.looking || this.#gone || (this.pages && !again)) return;
    this.looking = true;
    this.failed = false;
    try {
      const request = await pagesRequest(this.key, this.project, this.at);
      if (this.#gone) return;
      this.#kept = true;
      const made = await pagesMake(request);
      await carryFonts(this.project, made.fonts);
      const lacks = await pagesLacks(this.key);
      if (this.#gone) return;
      this.pages = made.pages;
      this.lacks = lacks;
    } catch (error) {
      console.warn('the pages of a document could not be made for a press', error);
      this.failed = true;
    } finally {
      this.looking = false;
      if (this.#gone) void this.letGo();
    }
  }

  /** Lets go of the pages: the dialog is closed. */
  async letGo(): Promise<void> {
    this.#gone = true;
    if (!this.#kept) return;
    this.#kept = false;
    await pagesStop(this.key).catch(() => {});
  }
}
