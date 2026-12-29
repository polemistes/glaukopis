/**
 * Choosing a document type on the pages of a side: every type that is a kind
 * of thing made, each as a page of the document's own text set in it
 * (`offered.ts`); the one pressed taken, with the few choices it names for
 * itself at the right, and *Use this*, which chooses it (`chooseTypeTold`).
 *
 * Each type's pages are made as the document's are, from the same request
 * with the type's design in its place and nothing of what the document says
 * otherwise or of one page alone (`typeAsked`), under a key of the type's
 * own, as a design that is pointed at is made (`designs/designs.svelte.ts`).
 * They are made one after another, the one taken and those in view first;
 * of each only the first page on which the running text stands is drawn
 * (`firstOfText`), and the child that made it is let go of once it is. Where
 * nothing is written yet, grey lines are where the text will stand (`standing-in.ts`). What
 * a choice changed is made anew in the same way, and what was made is kept
 * while the choosing is open, by the type and its options.
 *
 * The view of the pages holds one (`PagesView.svelte`), which is shown over
 * the pages, which stay as they were under it. So does the window that a file
 * is brought in by (`documents/type-to-be.svelte.ts`), in a window of its own.
 */

import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import { pagesDrawn, pagesMake, pagesMaps, pagesStop, type Design } from '$lib/api/pages';
import {
  templatesChosenIn,
  templatesDesign,
  templatesDesignWith,
  type Choice,
} from '$lib/api/templates';
import { captionRead } from '$lib/document/captions';
import { carriedLooked } from '$lib/document/carrying-fonts';
import { documents, heldAt, typeIdAt } from '$lib/document/documents.svelte';
import { kindsKept } from '$lib/project/model/kinds-whole';
import type { Project } from '$lib/project/model/project.svelte';
import { pagesAsked } from '../request';
import { chooseTypeTold } from './chosen';
import {
  firstOfText,
  offeredTypes,
  optionsKey,
  runningIn,
  taken as takenOf,
  typeAsked,
  type Offered,
} from './offered';
import { standingIn } from './standing-in';

/** A type's page as it was made: the page that stands for it, drawn. */
export interface Made {
  /** Which page of the type's pages it is, counted from one. */
  page: number;
  svg: string;
  /** Its size in points. */
  width: number;
  height: number;
}

/** So many pages are looked through for the running text, a few at a time. */
const LOOKED = 12;
const AT_A_TIME = 4;

interface Of {
  project: Project;
  /** The document whose pages are shown, which a type is chosen for where nothing else is said. */
  at: string;
  /** The key of the pages of the view, which the types' keys are made of. */
  key: string;
  /** A type was chosen, with the options of its choices, and whether what had no caption got one. */
  onchosen?: (id: string, options: Record<string, string>, captions: boolean) => void;
}

export class Choosing {
  readonly project: Project;
  readonly key: string;
  /** The document of the view. */
  readonly #document: string;
  readonly #onchosen: Of['onchosen'];
  /** The element that a type is chosen for: the document, or one in it that is to be typeset. */
  at = $state('');

  /** Whether the choosing is shown. */
  shown = $state(false);
  /** The type taken, by its id: the one whose choices are at the right. */
  taken = $state<string | null>(null);
  /** The types offered, as they were when the choosing was opened. */
  offered = $state.raw<Offered[]>([]);
  /** The choices each type names for itself, once it has been read; none for one that names none. */
  choices = new SvelteMap<string, Choice[]>();
  /** The option of each choice, by the type: an empty one is as the design has it, where it has none of them. */
  options = new SvelteMap<string, Record<string, string>>();
  /** The pages made, by the type and its options (`#madeKey`); null where it could not be made. */
  made = new SvelteMap<string, Made | null>();
  /** The types whose design says what a caption begins with, once their pages have been made. */
  begins = new SvelteSet<string>();
  /** Whether all that has no caption is to get one as the type is chosen: not until the writer says so. */
  captions = $state(false);
  /** The types whose places are in view. */
  inView = new SvelteSet<string>();
  /** Whether a type is being chosen: nothing else is chosen meanwhile. */
  using = $state(false);

  /** Rises each time the choosing opens or closes: what was being made before is then of nothing. */
  #turn = 0;
  /** Whether a making goes on. */
  #making = false;
  /** The turn whose types and choices have all been read. */
  #read = -1;
  #gone = false;

  constructor({ project, at, key, onchosen }: Of) {
    this.project = project;
    this.at = this.#document = at;
    this.key = key;
    this.#onchosen = onchosen;
  }

  /** The key under which a type's pages are made. */
  keyOf(id: string): string {
    return `${this.key}-type-${id}`;
  }

  /** The id of the type the document has. */
  get inUse(): string {
    return typeIdAt(this.project, this.at);
  }

  #madeKey(id: string, options: Record<string, string> = this.options.get(id) ?? {}): string {
    return `${id}\n${optionsKey(options)}`;
  }

  /** The page of a type as its options are now: undefined until it is made, null where it could not be. */
  madeOf(id: string): Made | null | undefined {
    return this.made.get(this.#madeKey(id));
  }

  // ---- opened and closed ----

  /** Opens the choosing for an element, with the type it has taken. */
  async open(at = this.#document): Promise<void> {
    if (this.shown || this.#gone) return;
    const turn = ++this.#turn;
    // What was made is of the text as it was, or of that of another.
    this.made.clear();
    this.at = at;
    this.captions = false;
    this.shown = true;
    await documents.load();
    if (turn !== this.#turn) return;
    this.offered = offeredTypes(documents.templates, this.project.heldTypes());
    const inUse = this.inUse;
    this.taken = this.offered.some((o) => o.id === inUse) ? inUse : (this.offered[0]?.id ?? null);
    await Promise.all(this.offered.map((o) => this.#readChoices(o, turn)));
    if (turn !== this.#turn) return;
    // Nothing is made before all is read: the one taken is the first.
    this.#read = turn;
    void this.#next(turn);
  }

  /** Closes it: the pages of the side are seen again. */
  close() {
    if (!this.shown) return;
    this.#turn++;
    this.shown = false;
    this.inView.clear();
  }

  /** The view is gone. */
  stop() {
    this.close();
    this.#gone = true;
  }

  /**
   * The choices of a type, and the option of each it is to be shown with:
   * for the type the document has, those of the design it holds; for
   * another, those of its own design, which are its first options.
   */
  async #readChoices(offered: Offered, turn: number): Promise<void> {
    const { id, held } = offered;
    if (held) {
      this.choices.set(id, []);
      return;
    }
    try {
      const type = await documents.templateOf(id);
      const choices = type.choices ?? [];
      const has = heldAt(this.project, this.at);
      const design: Design | undefined =
        id === this.inUse && has?.type.id === id && has.design
          ? has.design
          : choices.length
            ? await templatesDesign(id)
            : undefined;
      const told = design && choices.length ? await templatesChosenIn(id, design) : {};
      if (turn !== this.#turn) return;
      this.choices.set(id, choices);
      this.options.set(id, Object.fromEntries(choices.map((c) => [c.id, told[c.id] ?? ''])));
    } catch (error) {
      console.warn(`the choices of the type ${id} were not read`, error);
      this.choices.set(id, []);
    }
  }

  // ---- what is done ----

  /** Takes a type: its choices are shown at the right. */
  take(id: string) {
    this.taken = id;
    void this.#next(this.#turn);
  }

  /** Sets a choice of a type to an option: its page is made again with it. */
  choose(id: string, choice: string, option: string) {
    this.options.set(id, { ...(this.options.get(id) ?? {}), [choice]: option });
    void this.#next(this.#turn);
  }

  /** A type's place is in view, or no longer. */
  see(id: string, seen: boolean) {
    if (seen) this.inView.add(id);
    else this.inView.delete(id);
    if (seen) void this.#next(this.#turn);
  }

  /**
   * Chooses a type for the document, with the options of its choices that
   * are taken: what is told first, one step of undo; and the pages of the side
   * are then seen again. Whether it was chosen.
   */
  async use(id: string): Promise<boolean> {
    if (this.using) return false;
    this.using = true;
    try {
      const options = takenOf(this.options.get(id) ?? {});
      const captions = this.captions && this.begins.has(id);
      const chosen = await chooseTypeTold(this.project, this.at, id, options, captions);
      if (chosen) {
        this.#onchosen?.(id, options, captions);
        this.close();
      }
      return chosen;
    } finally {
      this.using = false;
    }
  }

  // ---- the pages made ----

  /** The type whose page is to be made next: the one taken, then those in view, then the rest, in their order. */
  #wanted(): string | null {
    const lacking = (id: string) => this.choices.has(id) && !this.made.has(this.#madeKey(id));
    if (this.taken && lacking(this.taken)) return this.taken;
    const ids = this.offered.map((o) => o.id);
    return ids.find((id) => this.inView.has(id) && lacking(id)) ?? ids.find(lacking) ?? null;
  }

  /** Makes the pages that are lacking, one after another, while the choosing is open. */
  async #next(turn: number): Promise<void> {
    if (this.#making || this.#read !== turn) return;
    this.#making = true;
    try {
      for (let id = this.#wanted(); id && turn === this.#turn; id = this.#wanted()) {
        const key = this.#madeKey(id);
        const made = await this.#make(id).catch((error) => {
          console.warn(`the pages of the type ${id} were not made`, error);
          return null;
        });
        if (turn === this.#turn) this.made.set(key, made);
      }
    } finally {
      this.#making = false;
    }
    // What was asked for while the last was made, also where it was closed and opened again meanwhile.
    if (this.#wanted()) void this.#next(this.#turn);
  }

  /** A type's pages made, the page found that stands for it, drawn, and the child let go of. */
  async #make(id: string): Promise<Made | null> {
    const { project, at } = this;
    const offered = this.offered.find((o) => o.id === id);
    if (!offered) return null;
    const options = takenOf(this.options.get(id) ?? {});
    const design = offered.held
      ? (offered.held.design ?? {})
      : await templatesDesignWith(id, options);
    if (Object.values(design.captions ?? {}).some((of) => captionRead(of).text))
      this.begins.add(id);
    const type = offered.held?.type ?? (await documents.templateOf(id));
    const { style } = await documents.choiceRead(project, at);
    await carriedLooked(project);
    const key = this.keyOf(id);
    const asked = typeAsked(pagesAsked(key, project, at, style), type, design);
    // Kinds that the type has not stay in the document, and look as they did.
    const kept = kindsKept(project, at, { type, design });
    if (Object.keys(kept).length) asked.changes = [kept];
    // Of a document without text its place is shown, in grey lines.
    const lines = standingIn(asked.document, design);
    if (lines) asked.document = lines.document;
    try {
      const made = await pagesMake(asked);
      const count = made.pages.length;
      if (!count) return null;
      const running = lines?.running ?? runningIn(asked.document);
      let page: number | null = null;
      for (let from = 1; from <= Math.min(count, LOOKED) && page === null; from += AT_A_TIME) {
        const numbers = Array.from(
          { length: Math.min(AT_A_TIME, count - from + 1, LOOKED - from + 1) },
          (_, i) => from + i,
        );
        page = firstOfText(await pagesMaps(key, numbers), running, lines ? made.pages : undefined);
      }
      page ??= 1;
      const [drawn] = await pagesDrawn(key, [page]);
      const of = made.pages[page - 1];
      return drawn && of ? { page, svg: drawn.svg, width: of.width, height: of.height } : null;
    } finally {
      await pagesStop(key).catch(() => {});
    }
  }
}
