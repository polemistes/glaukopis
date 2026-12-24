/**
 * The designs of the pages of a view, while they are shown: those the document
 * has, as the core tells them (`pagesDesigns`); another of them chosen for a
 * page, and a design made of one (`layPage`, `laying.ts`); and a page shown
 * made by a design that is pointed at, before it is chosen.
 *
 * That page is made with the pages under a key of their own, as printing
 * makes its own: with the request of the view and, laid over it, what the
 * choice would write (`withLaid`). Only the page is asked for of them; they are
 * let go of as soon as no design is chosen among any more.
 *
 * The view holds one (`holdDesigns`, while it is made), which the panel of a
 * page and what is drawn over the pages reach by `designsHere`.
 */

import { getContext, setContext } from 'svelte';
import { isBackendError } from '$lib/api/backend';
import {
  LACKING,
  pagesDesigns,
  pagesDrawn,
  pagesLay,
  pagesMake,
  pagesStop,
  type DesignShown,
  type PageOf,
  type Laying,
} from '$lib/api/pages';
import { carriedLooked } from '$lib/document/carrying-fonts';
import { designSaidIn } from '$lib/document/designs';
import { documents } from '$lib/document/documents.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { laying, layPage } from '../laying';
import type { Adjusting } from '../adjusting.svelte';
import type { Pages } from '../pages.svelte';
import { pagesAsked } from '../request';
import type { Taking } from '../taking.svelte';
import { withLaid } from './designs';

/** So long the pointer must rest on a design before the page is made by it, in milliseconds. */
const REST = 120;

/** A page as it would be made by a design, drawn where it stands. */
export interface Instead {
  page: number;
  name: string;
  svg: string;
  width: number;
  height: number;
}

interface Of {
  key: string;
  project: Project;
  at: string;
  pages: Pages;
  taking: Taking;
  adjusting: Adjusting;
  /** Shows the panel beside the pages, where it is not shown, and gives it, once it is there. */
  panel: () => HTMLElement | null;
}

export class Designs {
  readonly key: string;
  readonly project: Project;
  readonly at: string;
  readonly pages: Pages;
  readonly taking: Taking;
  readonly adjusting: Adjusting;
  readonly panel: Of['panel'];

  /** The designs of pages that the document has, as its pages were made last. */
  list = $state.raw<readonly DesignShown[]>([]);
  /** The page as a design that is pointed at would make it, until the pointer leaves that. */
  instead = $state.raw<Instead | null>(null);

  /** The pages that the designs were asked for with. */
  #listed: readonly PageOf[] | null = null;
  /** Rises with every pointing: what was asked for before is then not shown. */
  #turn = 0;
  /** The pages made by a design, by the page, the design and where it holds, while the pages are these. */
  #made = new Map<string, Promise<Instead | null>>();
  #madeFor: readonly PageOf[] | null = null;
  /** One making at a time under the key of the pages made by a design. */
  #making: Promise<unknown> = Promise.resolve();
  /** The stamps of the texts that were sent there, and are kept. */
  #sent: ReadonlySet<string> = new Set();
  #kept = false;
  #gone = false;

  constructor({ key, project, at, pages, taking, adjusting, panel }: Of) {
    this.key = key;
    this.project = project;
    this.at = at;
    this.pages = pages;
    this.taking = taking;
    this.adjusting = adjusting;
    this.panel = panel;
  }

  /** The key under which the pages are made that a design would make. */
  get keyInstead(): string {
    return `${this.key}-design`;
  }

  /** Asks the core for the designs, where they were not asked for with the pages as they are. */
  async read(): Promise<void> {
    const now = this.pages.pages;
    if (now === this.#listed || !now.length) return;
    this.#listed = now;
    try {
      const list = await pagesDesigns(this.key);
      if (this.pages.pages === now && !this.#gone) this.list = list;
    } catch (error) {
      this.#listed = null;
      console.warn('the designs of the pages were not told', error);
    }
  }

  // ---- a page as a design would make it ----

  /** The page is to be shown made by a design, or as it is where there is none. */
  point(page: number, name: string | null, every: boolean) {
    const turn = ++this.#turn;
    if (!name) {
      this.instead = null;
      return;
    }
    setTimeout(() => {
      if (turn !== this.#turn || this.#gone) return;
      void this.#instead(page, name, every).then((made) => {
        if (turn === this.#turn && !this.#gone) this.instead = made;
      });
    }, REST);
  }

  #instead(page: number, name: string, every: boolean): Promise<Instead | null> {
    if (this.#madeFor !== this.pages.pages) {
      this.#made.clear();
      this.#madeFor = this.pages.pages;
    }
    const key = `${page} ${every} ${name}`;
    let made = this.#made.get(key);
    if (!made) {
      made = this.#making
        .then(() => this.#make(page, name, every))
        .catch((error) => {
          console.warn('the page was not made by the design', error);
          return null;
        });
      this.#making = made;
      this.#made.set(key, made);
    }
    return made;
  }

  async #make(page: number, name: string, every: boolean): Promise<Instead | null> {
    if (this.#gone) return null;
    const laid = await pagesLay(this.key, page, laying('design', { name, every }));
    if (!laid || this.#gone) return null;
    const { project, at } = this;
    const { style } = await documents.choiceRead(project, at);
    await carriedLooked(project);
    const key = this.keyInstead;
    const ask = () =>
      withLaid(pagesAsked(key, project, at, style, this.#sent), designSaidIn(project, at), laid);
    let asked = ask();
    let made;
    this.#kept = true;
    try {
      made = await pagesMake(asked);
    } catch (error) {
      if (!isBackendError(error) || error.kind !== LACKING) throw error;
      // What was sent before is not kept: all of it is sent.
      this.#sent = new Set();
      asked = ask();
      made = await pagesMake(asked);
    }
    this.#sent = new Set(
      asked.document.sections.map((s) => s.stamp).filter((s) => !s.startsWith('?')),
    );
    const of = made.pages[laid.page - 1];
    if (!of || this.#gone) return null;
    const [drawn] = await pagesDrawn(key, [laid.page]);
    return drawn ? { page, name, svg: drawn.svg, width: of.width, height: of.height } : null;
  }

  /** No design is chosen among any more: the pages made by them are let go of. */
  letGo() {
    this.#turn++;
    this.instead = null;
    this.#made.clear();
    if (!this.#kept) return;
    this.#kept = false;
    this.#sent = new Set();
    const key = this.keyInstead;
    this.#making = this.#making.then(() => pagesStop(key).catch(() => {}));
  }

  /** The view is gone. */
  stop() {
    this.letGo();
    this.#gone = true;
  }

  // ---- what is written ----

  /** Another design for a page, counted from 1, for it alone or for every page like it. Says the page it is then seen on. */
  async choose(page: number, name: string, every: boolean): Promise<number | null> {
    this.point(page, null, every);
    return this.#lay(page, laying('design', { name, every }));
  }

  /** A design of the document made of a page, by the name the writer gives it, by which the page is then made. */
  async make(page: number, name: string): Promise<number | null> {
    return this.#lay(page, laying('make', { name: name.trim() }));
  }

  #lay(page: number, what: Laying): Promise<number | null> {
    const { laid } = this.pages.pages[page - 1] ?? {};
    return layPage(this.project, this.at, this.key, page, what, laid);
  }
}

const KEY = Symbol('designs of pages');

/** The designs of the pages of a view, held while it is shown: called as the view is made. */
export function holdDesigns(of: Of): Designs {
  const designs = new Designs(of);
  setContext(KEY, designs);
  $effect(() => () => designs.stop());
  return designs;
}

/** Those of the view that this is shown in; nothing outside one. */
export const designsHere = (): Designs | undefined => getContext<Designs | undefined>(KEY);
