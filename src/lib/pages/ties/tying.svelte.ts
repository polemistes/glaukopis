/**
 * Texts tied by hand on the pages: a word that is taken is tied to a word
 * pressed in another text; the ties that are shown, of the box or the word that
 * is taken, of the tie that is pointed at in the list of what was adjusted, or
 * the tie that is taken itself; and what is done to that one, where its words
 * are to stand and letting it go. One for each view of pages, made with it
 * (`PagesView.svelte`), and had by what is in that view through `tyingOf`.
 *
 * A tie is taken by the mark on its line, and is then what is taken of the
 * pages, which the panel beside them is then of (`TieRows.svelte`); nothing else
 * is taken meanwhile. What a tie is, and how it is kept, is `ties.ts`.
 */

import { getContext, setContext, untrack } from 'svelte';
import type { Adjusted } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { sameWay } from '$lib/project/model/spots';
import type { Adjusting } from '../adjusting.svelte';
import { endsThePage } from '../ending/ending';
import type { Pages } from '../pages.svelte';
import type { Point, Taking } from '../taking.svelte';
import type { Telling } from '../told/telling.svelte';
import { samePlace, under } from '../under';
import { stepOf } from '../ways';
import {
  isWhole,
  sayHolds,
  tie,
  tiesAt,
  tiesIn,
  tiesOf,
  tieOf,
  unheldOf,
  untie,
  wordOf,
  wordUnder,
  type Holds,
  type Tie,
  type Word,
} from './ties';

const KEY = Symbol('tying');

/** What the view of pages that something stands in ties. */
export const tyingOf = (): Tying | undefined => getContext<Tying | undefined>(KEY);

export class Tying {
  readonly #pages: Pages;
  readonly #taking: Taking;
  readonly #adjusting: Adjusting;
  readonly #telling: Telling;
  readonly #project: Project;

  /** The word that is to be tied, while the word it is tied to is waited for. */
  waiting = $state.raw<Word | null>(null);
  /** The tie that is taken, by its id. */
  taken = $state.raw<string | null>(null);
  /** The pages that its two words stand on, counted from 1; nought where one is not found. As `Ties.svelte` finds them. */
  standsOn = $state.raw<readonly number[]>([]);

  constructor(
    pages: Pages,
    taking: Taking,
    adjusting: Adjusting,
    telling: Telling,
    project: Project,
  ) {
    this.#pages = pages;
    this.#taking = taking;
    this.#adjusting = adjusting;
    this.#telling = telling;
    this.#project = project;
    setContext(KEY, this);
  }

  /** Lets go of the tie that is taken where anything else is, and of the word that waits where its paragraph is no longer: called as the view is made. */
  follow() {
    $effect(() => {
      void this.#taking.takes;
      untrack(() => (this.taken = null));
    });
    $effect(() => {
      const way = this.#taking.taken;
      untrack(() => {
        const word = this.waiting;
        const place = way?.thing?.place;
        const still =
          !!place &&
          samePlace(place, { element: word?.element ?? null, steps: word?.from.steps ?? [] });
        if (word && !still) this.waiting = null;
      });
    });
    $effect(() => {
      // A tie that is gone, by undo or from another window, is no longer taken.
      if (this.taken && !this.ties.some((one) => one.id === this.taken))
        untrack(() => (this.taken = null));
    });
  }

  /** Every tie of the document, those whose other half is gone among them. */
  readonly ties = $derived.by((): Tie[] => {
    const all: Adjusted[] = [];
    for (const id of this.#project.elementsOfPages())
      for (const one of this.#project.adjustedIn(id)) if (one.on === 'tie') all.push(one);
    return tiesOf(all.sort((a, b) => (a.id < b.id ? -1 : 1)));
  });

  /** Where pages are said to end, in the whole document: for the scripts, which read what was written. */
  pageEnds(): Adjusted[] {
    return this.#project
      .elementsOfPages()
      .flatMap((id) => this.#project.adjustmentsOf(id).filter(endsThePage));
  }

  /** The tie that is taken. */
  readonly tie = $derived.by(() => this.ties.find((one) => one.id === this.taken) ?? null);
  /** Why it does not hold, where it does not. */
  readonly unheld = $derived.by(() => (this.tie ? unheldOf(this.tie, this.#pages.untied) : null));

  /**
   * The ties that are shown on the pages: the one that is taken; or that
   * whose half is pointed at in the list of what was adjusted; or those of
   * the word that is taken, or of the texts that stand in the box that is.
   * Only those that tie something.
   */
  readonly shown = $derived.by((): Tie[] => {
    const whole = this.ties.filter(isWhole);
    if (this.tie) return whole.filter((one) => one.id === this.taken);
    const pointed = this.#telling.pointed?.one;
    if (pointed?.on === 'tie') return whole.filter((one) => one.id === tieOf(pointed));
    const way = this.#taking.taken;
    if (!way) return [];
    const word = wordOf(way);
    if (word) return tiesAt(whole, word);
    // Of a paragraph that is written in, those of all its words.
    const { element, steps } = way.thing?.place ?? {};
    if (element && steps && stepOf(way) !== 'box')
      return whole.filter((tie) =>
        tie.halves.some(
          (half) => half.element === element && !!half.from && sameWay(half.from.steps, steps),
        ),
      );
    if (stepOf(way) !== 'box') return [];
    const box = this.#adjusting.there?.box;
    const elements = new Set(box?.things.flatMap((thing) => thing.place.element ?? []) ?? []);
    return elements.size ? tiesIn(whole, elements) : [];
  });

  // ---- making one ----

  /** A word waits for the word it is to be tied to. */
  begin(word: Word) {
    this.waiting = word;
  }

  /** Nothing is tied. */
  giveUp() {
    this.waiting = null;
  }

  /** The word at a point of a page, where one is there that can be tied. */
  async wordAt({ page, x, y }: Point): Promise<Word | null> {
    const map = await this.#pages.map(page);
    return map ? wordUnder(under(map, x, y)) : null;
  }

  /**
   * A point of a page is pressed while a word waits: a word there in another
   * text is tied to it, and the tie is taken. One in the same text, or no
   * word, does nothing, and the word still waits.
   */
  async pressAt(point: Point) {
    const word = this.waiting;
    if (!word) return;
    const other = await this.wordAt(point);
    if (!other || other.element === word.element || this.waiting !== word) return;
    let made: string | null = null;
    this.#adjusting.change(() => (made = tie(this.#project, word, other)));
    this.waiting = null;
    if (made) this.take(made);
  }

  // ---- the tie that is taken ----

  /** Takes a tie: nothing else is taken meanwhile. */
  take(id: string) {
    this.#taking.letGo();
    this.waiting = null;
    this.taken = id;
  }

  /** Lets go of the tie that is taken. */
  letGo() {
    this.taken = null;
  }

  /** Says where the words of the tie that is taken are to stand: one step of undo. */
  hold(holds: Holds) {
    const now = this.tie;
    if (!now || now.holds === holds) return;
    this.#adjusting.change(() => sayHolds(this.#project, now, holds));
  }

  /** Lets a tie go, both its halves: one step of undo. */
  untie(of: Tie) {
    if (this.taken === of.id) this.taken = null;
    this.#adjusting.change(() => untie(this.#project, of));
  }
}
