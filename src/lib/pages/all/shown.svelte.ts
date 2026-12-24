/**
 * All pages shown, small, over the pages as they are read, and the pages read
 * again from there (`AllPages.svelte`); and something done to a page by hand,
 * here or there. What the view of the pages lends it is given to it: what it lets
 * go of while all pages are shown, and how it goes to a page and takes one.
 */

import { flushSync, tick, untrack } from 'svelte';
import type { Found, Laying, PageOf } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { layPage } from '../laying';

/** What the view of all pages is asked by the view of the pages. */
export interface AllView {
  toPage(n: number): void;
  zoomBy(steps: number): void;
  lay(n: number, what: Laying): void;
  focus(): void;
}

/** What the view of the pages lends. */
export interface Reading {
  project: Project;
  at: string;
  key: string;
  pages: () => readonly PageOf[];
  /** Lets go of what is taken, shown about it or being drawn: none of it is seen while all pages are. */
  letGo: () => void;
  /** Goes to a page as it is read, or to a place on one, which is lit. */
  toPage: (n: number) => void;
  showAt: (found: Found) => void;
  /** Takes a page. */
  take: (n: number) => void;
  /** Shows the panel, which says what is taken. */
  panel: () => void;
  /** Gives the pages as they are read the keys. */
  focus: () => void;
}

export class AllShown {
  /** Whether all pages are shown. */
  shown = $state(false);
  /** The view of them, while it is there. */
  view = $state<AllView>();
  readonly #reading: Reading;
  /** The page that something done by hand said to go to, once the pages are made with it, and whether it is taken there. */
  #laidTo: { page: number; takes: boolean; were: readonly PageOf[] } | null = null;

  constructor(reading: Reading) {
    this.#reading = reading;
  }

  /** Goes to the page that something done by hand said, once the pages are made with it: called as the view is made. */
  follow() {
    $effect(() => {
      const now = this.#reading.pages();
      untrack(() => {
        const to = this.#laidTo;
        if (!to || now === to.were) return;
        this.#laidTo = null;
        this.#reading.toPage(to.page);
        if (to.takes) this.#reading.take(to.page);
      });
    });
  }

  /** Shows all pages, or the pages as they were read again. */
  show(shown: boolean) {
    if (shown === this.shown || (shown && !this.#reading.pages().length)) return;
    if (shown) this.#reading.letGo();
    this.shown = shown;
    if (!shown) void tick().then(() => this.#reading.focus());
  }

  /** Reads the pages again at a page, with words lit on it where they were found there. */
  openAt(n: number, found?: Found) {
    this.show(false);
    flushSync();
    if (found) this.#reading.showAt(found);
    else this.#reading.toPage(n);
  }

  /** Goes to a page and takes it, with what is said of its design. */
  designOf(n: number) {
    this.openAt(n);
    this.#reading.take(n);
    this.#reading.panel();
  }

  /**
   * Does something to a page by hand, one step of undo, and goes to where it is then to be seen. The page is then what
   * is taken, but for one that was taken away.
   */
  lay(n: number, what: Laying) {
    if (this.shown && this.view) return this.view.lay(n, what);
    const { project, at, key, pages, letGo } = this.#reading;
    const were = pages();
    void layPage(project, at, key, n, what, were[n - 1]?.laid).then((to) => {
      if (to === null) return;
      const takes = what.do !== 'away';
      if (!takes) letGo();
      this.#laidTo = { page: to, takes, were };
    });
  }
}
