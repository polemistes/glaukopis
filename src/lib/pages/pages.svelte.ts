/**
 * The pages of a document as the window has them: how many there are, how
 * large, and the pictures and the maps of those that are looked at. They are
 * made and kept by the core (`api/pages.ts`); here the document is sent when
 * something in it has changed, a moment after the writing pauses, or at once
 * where it is of the pages themselves or written on them; and what is in view is
 * asked for. Two makings never go on at once: what changes meanwhile is sent when
 * the pages of the last have come.
 *
 * A picture is kept by the stamp of its page, so that a page that only has
 * another number than it had is not drawn again. A map is kept only until the
 * pages are made anew: a page may look as it did and come from another place
 * in the text.
 */

import { untrack } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';
import { isBackendError } from '$lib/api/backend';
import {
  LACKING,
  pagesDrawn,
  pagesFind,
  pagesFirstIn,
  pagesLetters,
  pagesNearest,
  pagesAll,
  pagesInStep,
  pagesFontsWith,
  pagesScripts,
  pagesLook,
  pagesMake,
  pagesMaps,
  pagesStop,
  type Found,
  type InStepFound,
  type LettersLine,
  type Nearest,
  type LookAsked,
  type AllAsked,
  type AllTold,
  type LookTold,
  type PageDrawn,
  type PageMap,
  type PageOf,
  type Scripts,
  type Spot,
  type FontUsed,
  type NumbersTold,
  type TextPlace,
  type Trouble,
  type Untied,
} from '$lib/api/pages';
import { carriedHere, carriedLooked, carryFonts } from '$lib/document/carrying-fonts';
import { documents } from '$lib/document/documents.svelte';
import { files } from '$lib/files/store.svelte';
import { documentMark } from '$lib/project/model/document';
import type { Project } from '$lib/project/model/project.svelte';
import { describeError } from '$lib/ui/toast.svelte';
import { KEPT } from '$lib/ui/pages';
import { pagesAsked } from './request';
import { atLeft, facedBy, type Sides } from './sides';
import type { Paper } from './snapping';

/** So long after the last change the pages are made anew, in milliseconds, at the least and at the most. */
export const AFTER = { least: 350, most: 2500 };
/** What the window itself needs to read a long document, so many times over, is how long the writing must have paused. */
const PAUSES = 15;
/** So many pictures are asked for at once: those in view come first, and what is asked for next is what is in view then. */
const AT_ONCE = 4;
/** Where the core has lost the pages, they are made again; but not over and over. */
const LOST_AGAIN = 5000;

/** A letter on the page that is read, by which the page is found again when others have come or gone before it. */
export interface Read {
  page: number;
  spot: Spot;
  /** What the text of its element was, by its stamp: where that is another, the letter may stand elsewhere in it. */
  text: string;
}

/** What writes on the pages themselves (`writing/`), as far as the making of them goes with it. */
export interface Writer {
  /**
   * The document is read now: what is written after this is on no page that comes of it. Gives the
   * paragraph that is written in where nothing is in it yet, so that it has a line all the same.
   */
  read(): TextPlace | undefined;
  /** The pages of what was read last are there. */
  came(): void;
  /** The page that the cursor is on, which is drawn before the others. */
  page(): number | null;
}

/** How long each part took of the last making of what was written on the pages, in milliseconds: for measuring. */
export interface Took {
  /** When it was asked for, as the window counts time. */
  at: number;
  /** From when it was asked for: the document read here; the pages back from the core; the page with the cursor back, as it is to be drawn. */
  read: number;
  made: number;
  drawn: number;
}

export class Pages {
  /** Who writes on them; nothing where nobody does. */
  writer: Writer | null = null;
  took: Took | null = null;
  /** The pages there are, in their order, as they were made last. */
  pages = $state.raw<readonly PageOf[]>([]);
  /** At which side of the spine they stand, or that no page faces another. */
  sides = $state.raw<Sides>({ single: false });
  trouble = $state.raw<readonly Trouble[]>([]);
  /** The fonts they are set in, as the core tells them (`PagesMade.fonts`). */
  fonts = $state.raw<readonly FontUsed[]>([]);
  /** What was asked for in surroundings that are no more, by its id: it does nothing on these pages. */
  asleep = $state.raw<ReadonlySet<string>>(new Set());
  /** What elements without a name are called, by their ids: the division of the document that each is. */
  called = $state.raw<Readonly<Record<string, string>>>({});
  /** The elements and the pictures that boxes name, by their ids: the first and the last page that each stands on in such a box. */
  boxed = $state.raw<Readonly<Record<string, readonly [number, number]>>>({});
  /** The halves of the ties made by hand that do not hold, by their ids, with why. */
  untied = $state.raw<ReadonlyMap<string, Untied['why']>>(new Map());
  /** The texts in step that are not so on some pages, with those and why. */
  outOfStep = $state.raw<readonly Untied[]>([]);
  /** Every place where something is said of the numbers of pages, with the first page it holds on. */
  numbering = $state.raw<readonly NumbersTold[]>([]);
  /** What was said of the pages that these were made with, as `Project.pagesChanged` counts it. */
  madeWith = $state(0);
  /** Why the pages could not be made the last time, in the words of the core; nothing where they were. */
  failure = $state<string | null>(null);
  #hasMade = $state(false);
  /** The pages were made, and there are none: the writer deleted them all. */
  readonly hasNone = $derived(this.#hasMade && !this.pages.length);
  /** Whether they are being made. */
  working = $state(false);
  /** What is read, as the view says it. */
  read: Read | null = null;
  /** The page on which what was read stands now that the pages were made anew; nothing where it was not sought. */
  readOn: number | null = null;

  readonly #key: string;
  readonly #project: Project;
  readonly #at: string;

  /** The stamps of the texts that were sent, and are kept where the pages are made. */
  #sent: ReadonlySet<string> = new Set();
  /** The stamps of all texts as these pages have them, by their elements. */
  #texts: ReadonlyMap<string, string | null> = new Map();
  /** What the pages that are shown were made from; nothing where they are to be made whatever the document says. */
  #from: string | null = null;
  /** Rises with every making. */
  #made = 0;
  #gone = false;

  /** The making that goes on: never two at once. */
  #running: Promise<void> | null = null;
  #again = false;
  #timer: ReturnType<typeof setTimeout> | undefined;
  /** What was changed last was written here, and is sent already. */
  #written = false;
  /** The images in the text that were not on this computer when the pages were made, by their files; and those that have come since. */
  #imagesLacking = $state.raw<readonly string[]>([]);
  readonly #came = new Set<string>();
  /** How long the window itself was at work to read the document the last time, in milliseconds. */
  #reading = 0;
  #lost = -LOST_AGAIN;

  /** The pages as the core wrote them, by their stamps. */
  readonly #pictures = new SvelteMap<number, string>();
  /** The stamp a page was shown by last: its picture stays until the new one has come. */
  readonly #shown = new Map<number, number>();
  /** The stamps that were asked for in vain since the pages were made, or since what is in view is another. */
  readonly #tried = new Set<number>();
  #view: readonly number[] = [];
  #near: readonly number[] = [];
  #drawing = false;

  readonly #maps = new Map<number, PageMap>();
  /** Rises as maps come, for what is drawn by them (`mapNow` tells nobody that another is there). */
  mapped = $state(0);
  readonly #mapping = new Map<number, Promise<void>>();

  /** What the pages are made under, which what is asked of them goes by. */
  get key(): string {
    return this.#key;
  }

  /** The pages of the document of an element; the key tells them from others that are shown at the same time. */
  constructor(key: string, project: Project, at: string) {
    this.#key = key;
    this.#project = project;
    this.#at = at;
  }

  /** Keeps the pages to the document, while what calls it is shown: called as a component is made. */
  follow() {
    $effect(() => this.#project.onChange(() => this.later()));
    // The reference style and the design may be another though nothing in the project was
    // changed: the document type they come from has been read, or is another.
    $effect(() => {
      void documents.choice(this.#project, this.#at);
      void this.#project.documentsSaid;
      this.later();
    });
    // A font that the document carries, or an image in what a box shows, has arrived, and its pages were made without it.
    $effect(() => {
      void carriedHere(this.#project);
      this.later();
    });
    // An image in the text that was not here when the pages were made, as one from another computer, has arrived.
    $effect(() => {
      const came = this.#imagesLacking.filter((hash) => files.get(hash)?.exists);
      if (!came.length) return;
      untrack(() => {
        came.forEach((hash) => this.#came.add(hash));
        this.#imagesLacking = this.#imagesLacking.filter((hash) => !this.#came.has(hash));
        this.later();
      });
    });
    // What is said of the pages, or taken back, is seen on them at once: only writing is waited for.
    let said = untrack(() => this.#project.pagesChanged);
    $effect(() => {
      const now = this.#project.pagesChanged;
      if (now === said) return;
      said = now;
      untrack(() => void this.refresh());
    });
    $effect(() => () => this.stop());
  }

  // ---- making them ----

  /** The document may have changed: the pages are made anew when the writing pauses; the first at once. */
  later() {
    if (this.#gone) return;
    if (this.#written) {
      this.#written = false;
      return;
    }
    clearTimeout(this.#timer);
    const wait = Math.min(AFTER.most, Math.max(AFTER.least, this.#reading * PAUSES));
    this.#timer = setTimeout(() => void this.refresh(), this.#made ? wait : 0);
  }

  /** Something was written on the pages themselves, and is to be seen there: it waits for nothing but the pages that are being made. */
  written() {
    // What changed is told of in a moment (`Project.onChange`), and is then not asked for once more.
    this.#written = true;
    setTimeout(() => (this.#written = false));
    void this.refresh();
  }

  /**
   * Makes the pages as the document is now, if it is another than the one
   * they are of; whatever it is, where `anew`. Over when they are there.
   */
  refresh(anew = false): Promise<void> {
    clearTimeout(this.#timer);
    if (anew) this.#from = null;
    this.#again = true;
    this.#running ??= this.#run().finally(() => (this.#running = null));
    return this.#running;
  }

  async #run() {
    while (this.#again && !this.#gone) {
      this.#again = false;
      await this.#make();
    }
  }

  async #make() {
    const project = this.#project;
    const at = this.#at;
    try {
      const { style } = await documents.choiceRead(project, at);
      await carriedLooked(project);
      if (this.#gone) return;
      const began = performance.now();
      const madeWith = project.pagesChanged;
      const writes = this.writer?.read();
      const ask = () => pagesAsked(this.#key, project, at, style, this.#sent, writes);
      let asked = ask();
      const { document, ...said } = asked;
      const texts = new Map([...project.nodes.keys()].map((id) => [id, project.stampOf(id)]));
      const from = `${JSON.stringify(said)}\n${untrack(() => carriedHere(project))}\n${[...this.#came].join(' ')}\n${documentMark(document)}`;
      this.#reading = performance.now() - began;
      // Much that changes in a project changes nothing in the document.
      if (from === this.#from) {
        this.madeWith = madeWith;
        this.writer?.came();
        return;
      }
      this.working = true;
      const took = { at: began, read: performance.now() - began, made: 0, drawn: 0 };
      let made;
      try {
        made = await pagesMake(asked);
      } catch (error) {
        if (!isBackendError(error) || error.kind !== LACKING) throw error;
        // What was sent before is not kept: all of it is sent.
        this.#sent = new Set();
        asked = ask();
        made = await pagesMake(asked);
      }
      const readOn = await this.#seek(made.pages);
      if (this.#gone) return;
      this.#sent = new Set(
        asked.document.sections.map((s) => s.stamp).filter((s) => !s.startsWith('?')),
      );
      this.#from = from;
      this.#texts = texts;
      this.#made++;
      for (const n of this.#near) {
        const stamp = this.pages[n - 1]?.stamp;
        if (stamp !== undefined && this.#pictures.has(stamp)) this.#shown.set(n, stamp);
      }
      this.#tried.clear();
      this.#maps.clear();
      this.#mapping.clear();
      const { single, firstLeft = false, boundRight = false } = made;
      this.sides = { single, firstLeft, boundRight };
      this.trouble = made.trouble;
      this.#imagesLacking = this.#lackingImages(made.trouble);
      this.fonts = made.fonts ?? [];
      this.asleep = new Set(made.asleep);
      this.called = made.called ?? {};
      this.boxed = made.boxed ?? {};
      this.numbering = made.numbering ?? [];
      const untied = made.untied ?? [];
      this.untied = new Map(
        untied
          .filter(({ pages }) => !pages?.length)
          .flatMap(({ halves, why }) => halves.map((half) => [half, why] as const)),
      );
      this.outOfStep = untied.filter(({ pages }) => pages?.length);
      this.madeWith = madeWith;
      this.readOn = readOn;
      this.pages = made.pages;
      this.#hasMade = true;
      this.failure = null;
      took.made = performance.now() - began;
      this.took = took;
      void this.#draw().then(() => (took.drawn ||= performance.now() - began));
      // After the page that the cursor is on has been asked for, where its letters stand.
      this.writer?.came();
      void carryFonts(project, made.fonts);
    } catch (error) {
      if (this.#gone) return;
      this.#from = null;
      this.failure = describeError(error) ?? '';
    } finally {
      this.working = false;
    }
  }

  /** The files of the images that the pages lack, of the elements they are written in. */
  #lackingImages(trouble: readonly Trouble[]): string[] {
    const elements = trouble.flatMap((one) =>
      one.kind === 'picture' && one.place?.element ? [one.place.element] : [],
    );
    if (!elements.length) return [];
    if (!files.loaded) void files.load();
    const shown = [...new Set(elements)].flatMap((id) => this.#project.node(id)?.set ?? []);
    const all = shown.flatMap((one) => (one.kind === 'figure' && one.file ? [one.file] : []));
    return [...new Set(all)].filter((hash) => !files.get(hash)?.exists);
  }

  /**
   * The page, of those just made, that what is read now stands on: sought
   * only where the page of its number is another, and its text is the same.
   */
  async #seek(now: readonly PageOf[]): Promise<number | null> {
    const read = this.read;
    if (!read || now[read.page - 1]?.stamp === this.pages[read.page - 1]?.stamp) return null;
    if (!read.spot.element || this.#project.stampOf(read.spot.element) !== read.text) return null;
    try {
      return (await pagesFind(this.#key, read.spot, Math.max(1, read.page - 2)))?.page ?? null;
    } catch {
      return null;
    }
  }

  /** The core has the pages no more, as where the child that kept them has ended: they are made again. */
  #lack(error: unknown): boolean {
    if (!isBackendError(error) || error.kind !== LACKING || this.#gone) return false;
    const now = performance.now();
    if (now - this.#lost < LOST_AGAIN) return false;
    this.#lost = now;
    this.#sent = new Set();
    void this.refresh(true);
    return true;
  }

  // ---- their pictures ----

  /** What is looked at: the pages in view, and those beside them, which are asked for after. */
  look(view: readonly number[], near: readonly number[]) {
    const same = (a: readonly number[], b: readonly number[]) =>
      a.length === b.length && a.every((n, i) => n === b[i]);
    if (same(view, this.#view) && same(near, this.#near)) return;
    this.#view = view;
    this.#near = near;
    this.#tried.clear();
    void this.#draw();
  }

  /** A page as the core wrote it: as it is, or as it was until that has come; nothing before the first. */
  picture(page: number): string | undefined {
    const stamp = this.pages[page - 1]?.stamp;
    const now = stamp === undefined ? undefined : this.#pictures.get(stamp);
    if (now) return now;
    const before = this.#shown.get(page);
    return before === undefined ? undefined : this.#pictures.get(before);
  }

  /** The pages whose pictures are to be asked for now: that with the cursor by itself, then those in view, and not more than come at once. */
  #lacking(): number[] {
    const lacks = (n: number) => {
      const stamp = this.pages[n - 1]?.stamp;
      return stamp !== undefined && !this.#pictures.has(stamp) && !this.#tried.has(stamp);
    };
    const view = this.#view.filter(lacks);
    const cursor = this.writer?.page();
    if (cursor && view.includes(cursor)) return [cursor];
    return (view.length ? view : this.#near.filter(lacks)).slice(0, AT_ONCE);
  }

  async #draw() {
    if (this.#drawing) return;
    this.#drawing = true;
    try {
      for (let asked = this.#lacking(); asked.length && !this.#gone; asked = this.#lacking()) {
        for (const n of asked) this.#tried.add(this.pages[n - 1].stamp);
        const came = await pagesDrawn(this.#key, asked);
        if (this.#gone) return;
        for (const page of came) this.#take(page);
        this.#tidy();
      }
    } catch (error) {
      // Those that are there stay; they are asked for again when the pages are moved.
      if (!this.#gone && !this.#lack(error)) console.warn('pages could not be drawn', error);
    } finally {
      this.#drawing = false;
    }
  }

  #take(page: PageDrawn) {
    // Made anew meanwhile, the page may be another than was asked for: it is kept as what it is.
    if (!this.#pictures.has(page.stamp)) this.#pictures.set(page.stamp, page.svg);
    this.#shown.set(page.number, page.stamp);
  }

  /** Lets go of the pictures of pages far from what is looked at, and of pages that are no more. */
  #tidy() {
    const near = this.#near;
    if (!near.length) return;
    const use = new Set<number>();
    for (const n of near) {
      const before = this.#shown.get(n);
      if (before !== undefined) use.add(before);
    }
    const middle = near[near.length >> 1];
    const first = Math.max(1, Math.min(near[0], middle - (KEPT >> 1)));
    const last = Math.min(this.pages.length, Math.max(near[near.length - 1], middle + (KEPT >> 1)));
    for (let n = first; n <= last; n++) use.add(this.pages[n - 1].stamp);
    for (const stamp of this.#pictures.keys()) if (!use.has(stamp)) this.#pictures.delete(stamp);
    for (const n of this.#shown.keys()) if (n < first || n > last) this.#shown.delete(n);
  }

  // ---- what stands where ----

  /** What stands where on a page as it is now: asked for where it is not there; nothing where it cannot be had. */
  async map(page: number): Promise<PageMap | null> {
    // Twice, since the pages may be made anew while the map is on its way.
    for (let i = 0; i < 2 && !this.#maps.has(page) && !this.#gone; i++) await this.maps([page]);
    return this.#maps.get(page) ?? null;
  }

  /** The same, where it is there already. */
  mapNow(page: number): PageMap | undefined {
    return this.#maps.get(page);
  }

  /** Whether the text of an element is as these pages have it, so that what they tell of a place in it is so. */
  isAsMade = (element: string): boolean =>
    this.#texts.has(element) && this.#texts.get(element) === this.#project.stampOf(element);

  /** A page as what is dragged on it meets it. Of the page that faces it nothing is seen where they do not stand beside each other (`beside`). */
  paper(page: number, beside: boolean): Paper | undefined {
    const own = this.pages[page - 1];
    const faces = own && facedBy(page, this.sides, this.pages.length);
    if (!own || !faces) return own;
    const { width, past } = this.pages[faces - 1];
    const facing = {
      left: !atLeft(page, this.sides),
      ...(beside ? { width, past } : { width: 0 }),
    };
    return { ...own, facing };
  }

  /** The maps of pages asked for, those that are not there: over when they have come. */
  async maps(pages: readonly number[]): Promise<void> {
    const lacking = pages.filter(
      (n) => n <= this.pages.length && !this.#maps.has(n) && !this.#mapping.has(n),
    );
    if (lacking.length) {
      const made = this.#made;
      const asking = pagesMaps(this.#key, lacking)
        .then((came) => {
          if (made !== this.#made) return;
          for (const map of came) this.#maps.set(map.number, map);
          this.mapped++;
        })
        .catch((error) => {
          if (!this.#gone && !this.#lack(error)) console.warn('a page could not be read', error);
        })
        .finally(() => {
          if (made === this.#made) for (const n of lacking) this.#mapping.delete(n);
        });
      for (const n of lacking) this.#mapping.set(n, asking);
    }
    await Promise.all(pages.map((n) => this.#mapping.get(n)));
  }

  /**
   * Where a letter of the text stands, in the pages as the document is now:
   * what was just written is on them first. The place at or after the page
   * `from`, where it is printed more than once.
   */
  async find(spot: Spot, from: number): Promise<Found | null> {
    await this.refresh();
    if (this.#gone || !this.pages.length) return null;
    try {
      return await pagesFind(this.#key, spot, Math.max(1, from));
    } catch (error) {
      if (!this.#gone && !this.#lack(error)) console.warn('a place was not found', error);
      return null;
    }
  }

  /** How a text that stands on the pages is set, or a word of it, and where the design says it; nothing where that cannot be had. */
  async setting(asked: LookAsked): Promise<LookTold | null> {
    if (this.#gone) return null;
    try {
      return await pagesLook(this.#key, asked);
    } catch (error) {
      if (!this.#gone && !this.#lack(error)) console.warn('how a text is set was not told', error);
      return null;
    }
  }

  /** The same of what is no text: a page, a box on it, the document. */
  async all(asked: AllAsked): Promise<AllTold | null> {
    if (this.#gone) return null;
    try {
      return await pagesAll(this.#key, asked);
    } catch (error) {
      if (!this.#gone && !this.#lack(error)) console.warn('what is said of it was not told', error);
      return null;
    }
  }

  // ---- the letters, for one who writes on the pages ----

  /** Where the letters of a text stand, line after line; of one that is the same on every page at a page or after it. Nothing where that cannot be had. */
  letters(place: TextPlace, page: number): Promise<LettersLine[] | null> {
    return this.#asked(() => pagesLetters(this.#key, place, page));
  }

  /** The place in the texts of the writer that is nearest a point of a page. */
  nearest(page: number, x: number, y: number): Promise<Nearest | null> {
    return this.#asked(() => pagesNearest(this.#key, page, x, y));
  }

  /** Where the first letter would stand in a box of a page that has no text. */
  firstIn(page: number, box: string): Promise<LettersLine | null> {
    return this.#asked(() => pagesFirstIn(this.#key, page, box));
  }

  /** The scripts that the document has letters of, and all there are; nothing where that cannot be had. */
  scripts(): Promise<Scripts | null> {
    return this.#asked(() => pagesScripts(this.#key));
  }

  /** The fonts that have every letter of a script that the document has, of those there are and of these files that it carries. */
  async fontsFor(script: string, carried: readonly string[]): Promise<string[] | null> {
    const letters = (await this.scripts())?.used.find((one) => one.script === script)?.letters;
    return letters ? this.#asked(() => pagesFontsWith(letters, carried)) : null;
  }

  async #asked<T>(ask: () => Promise<T>): Promise<T | null> {
    if (this.#gone || !this.pages.length) return null;
    try {
      return await ask();
    } catch (error) {
      if (!this.#gone && !this.#lack(error)) console.warn('the letters were not told', error);
      return null;
    }
  }

  /**
   * What each way of keeping two elements in step all through finds in them,
   * in the document as it is now; nothing where that cannot be had.
   */
  async inStep(a: string, b: string): Promise<InStepFound | null> {
    await this.refresh();
    if (this.#gone || !this.pages.length) return null;
    try {
      return await pagesInStep(this.#key, a, b);
    } catch (error) {
      if (!this.#gone && !this.#lack(error))
        console.warn('what two texts have was not told', error);
      return null;
    }
  }

  /** They are no longer shown. */
  stop() {
    if (this.#gone) return;
    this.#gone = true;
    clearTimeout(this.#timer);
    this.#pictures.clear();
    void pagesStop(this.#key).catch(() => {});
  }
}
